const express = require('express');
const router = express.Router();
const { body, query, param, validationResult } = require('express-validator');
const Background = require('../../models/Background');
const User = require('../../models/User');
const adminGuard = require('../../middleware/adminGuard');
const { requireAuth, optionalAuth } = require('../../middleware/auth');

// Simple in-memory view deduplication: ip+id -> timestamp
const viewCache = new Map();
const VIEW_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes per IP per item

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
};

// GET /api/backgrounds
router.get('/', optionalAuth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('category').optional().isString(),
  query('search').optional().isString().trim(),
  query('sort').optional().isIn(['newest', 'oldest', 'popular', 'mostViewed']),
  query('featured').optional().isBoolean(),
  handleValidation
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category.toLowerCase();
    }

    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    let sortOption = { createdAt: -1 };
    switch (req.query.sort) {
      case 'oldest': sortOption = { createdAt: 1 }; break;
      case 'popular': sortOption = { likes: -1, createdAt: -1 }; break;
      case 'mostViewed': sortOption = { views: -1, createdAt: -1 }; break;
    }

    const [backgrounds, total] = await Promise.all([
      Background.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
      Background.countDocuments(filter)
    ]);

    res.json({
      data: backgrounds.map(b => ({
        ...b,
        hasLiked: req.user ? b.likedBy?.some(id => id.toString() === req.user._id.toString()) : false,
        hasSaved: req.user ? req.user.savedBackgrounds?.some(id => id.toString() === b._id.toString()) : false
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Error fetching backgrounds:', error);
    res.status(500).json({ error: 'Failed to fetch backgrounds' });
  }
});

// GET /api/backgrounds/:id
router.get('/:id', optionalAuth, [
  param('id').isMongoId().withMessage('Invalid background ID'),
  handleValidation
], async (req, res) => {
  try {
    const ip = req.ip || req.socket.remoteAddress;
    const cacheKey = `${ip}:${req.params.id}`;
    const now = Date.now();
    const lastView = viewCache.get(cacheKey);
    const shouldCount = !lastView || (now - lastView) > VIEW_COOLDOWN_MS;
    if (shouldCount) viewCache.set(cacheKey, now);

    const background = await Background.findByIdAndUpdate(
      req.params.id,
      shouldCount ? { $inc: { views: 1 } } : {},
      { new: true }
    ).lean();

    if (!background) {
      return res.status(404).json({ error: 'Background not found' });
    }

    res.json({
      data: {
        ...background,
        hasLiked: req.user ? background.likedBy?.some(id => id.toString() === req.user._id.toString()) : false,
        hasSaved: req.user ? req.user.savedBackgrounds?.some(id => id.toString() === background._id.toString()) : false
      }
    });
  } catch (error) {
    console.error('Error fetching background:', error);
    res.status(500).json({ error: 'Failed to fetch background' });
  }
});

// POST /api/backgrounds (requires login)
router.post('/', requireAuth, [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 500 }),
  body('category').trim().notEmpty().withMessage('Category is required')
    .isIn(['gradients', 'patterns', 'animated', 'glassmorphism', 'neumorphism', 'mesh', 'geometric', 'abstract', 'other']),
  body('css').notEmpty().withMessage('CSS code is required').isLength({ max: 100000 }),
  body('html').optional().isString().isLength({ max: 100000 }),
  body('js').optional().isString().isLength({ max: 100000 }),
  body('author').optional().trim().isLength({ max: 50 }),
  body('tags').optional().isArray({ max: 10 }),
  body('tags.*').optional().isString().trim().isLength({ max: 30 }),
  handleValidation
], async (req, res) => {
  try {
    const { title, description, category, css, html, js, author, tags } = req.body;
    const background = await Background.create({
      title, description, category, css,
      html: html || '',
      js: js || '',
      author: author || req.user.name || 'Anonymous',
      tags: tags || []
    });

    res.status(201).json({ data: background });
  } catch (error) {
    console.error('Error creating background:', error);
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map(e => e.message).join(', ');
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: 'Failed to create background' });
  }
});

// PATCH /api/backgrounds/:id/like - Toggle like (requires login)
router.patch('/:id/like', requireAuth, [
  param('id').isMongoId().withMessage('Invalid background ID'),
  handleValidation
], async (req, res) => {
  try {
    const userId = req.user._id;
    const background = await Background.findById(req.params.id);
    if (!background) return res.status(404).json({ error: 'Background not found' });

    const alreadyLiked = background.likedBy.some(id => id.toString() === userId.toString());

    if (alreadyLiked) {
      background.likedBy.pull(userId);
      background.likes = Math.max(0, background.likes - 1);
      await User.findByIdAndUpdate(userId, { $pull: { likedBackgrounds: background._id } });
    } else {
      background.likedBy.push(userId);
      background.likes += 1;
      await User.findByIdAndUpdate(userId, { $addToSet: { likedBackgrounds: background._id } });
    }

    await background.save();
    res.json({ data: { likes: background.likes, hasLiked: !alreadyLiked } });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Failed to update like' });
  }
});

// PATCH /api/backgrounds/:id/save - Toggle save (requires login)
router.patch('/:id/save', requireAuth, [
  param('id').isMongoId().withMessage('Invalid background ID'),
  handleValidation
], async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const alreadySaved = user.savedBackgrounds.some(id => id.toString() === req.params.id);

    if (alreadySaved) {
      await User.findByIdAndUpdate(userId, { $pull: { savedBackgrounds: req.params.id } });
    } else {
      await User.findByIdAndUpdate(userId, { $addToSet: { savedBackgrounds: req.params.id } });
    }

    res.json({ data: { hasSaved: !alreadySaved } });
  } catch (error) {
    console.error('Error toggling save:', error);
    res.status(500).json({ error: 'Failed to update save' });
  }
});

// DELETE /api/backgrounds/:id
router.delete('/:id', adminGuard, [
  param('id').isMongoId().withMessage('Invalid background ID'),
  handleValidation
], async (req, res) => {
  try {
    const background = await Background.findByIdAndDelete(req.params.id);
    if (!background) {
      return res.status(404).json({ error: 'Background not found' });
    }
    res.json({ message: 'Background deleted successfully' });
  } catch (error) {
    console.error('Error deleting background:', error);
    res.status(500).json({ error: 'Failed to delete background' });
  }
});

module.exports = router;
