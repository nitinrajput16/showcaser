const express = require('express');
const router = express.Router();
const { body, query, param, validationResult } = require('express-validator');
const Component = require('../../models/Component');
const User = require('../../models/User');
const adminGuard = require('../../middleware/adminGuard');
const { requireAuth, optionalAuth } = require('../../middleware/auth');

// Simple in-memory view deduplication: ip+id -> timestamp
const viewCache = new Map();
const VIEW_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes per IP per item

// Validation middleware
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
};

// GET /api/components - List components with filtering, search, pagination
router.get('/', optionalAuth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1-50'),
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
      default: sortOption = { createdAt: -1 };
    }

    const [components, total] = await Promise.all([
      Component.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
      Component.countDocuments(filter)
    ]);

    res.json({
      data: components.map(c => ({
        ...c,
        hasLiked: req.user ? c.likedBy?.some(id => id.toString() === req.user._id.toString()) : false,
        hasSaved: req.user ? req.user.savedComponents?.some(id => id.toString() === c._id.toString()) : false
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching components:', error);
    res.status(500).json({ error: 'Failed to fetch components' });
  }
});

// GET /api/components/:id - Get single component
router.get('/:id', optionalAuth, [
  param('id').isMongoId().withMessage('Invalid component ID'),
  handleValidation
], async (req, res) => {
  try {
    const ip = req.ip || req.socket.remoteAddress;
    const cacheKey = `${ip}:${req.params.id}`;
    const now = Date.now();
    const lastView = viewCache.get(cacheKey);
    const shouldCount = !lastView || (now - lastView) > VIEW_COOLDOWN_MS;
    if (shouldCount) viewCache.set(cacheKey, now);

    const component = await Component.findByIdAndUpdate(
      req.params.id,
      shouldCount ? { $inc: { views: 1 } } : {},
      { new: true }
    ).lean();

    if (!component) {
      return res.status(404).json({ error: 'Component not found' });
    }

    res.json({
      data: {
        ...component,
        hasLiked: req.user ? component.likedBy?.some(id => id.toString() === req.user._id.toString()) : false,
        hasSaved: req.user ? req.user.savedComponents?.some(id => id.toString() === component._id.toString()) : false
      }
    });
  } catch (error) {
    console.error('Error fetching component:', error);
    res.status(500).json({ error: 'Failed to fetch component' });
  }
});

// POST /api/components - Create component (requires login)
router.post('/', requireAuth, [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 500 }),
  body('category').trim().notEmpty().withMessage('Category is required')
    .isIn(['buttons', 'cards', 'forms', 'navigation', 'modals', 'loaders', 'tooltips', 'badges', 'alerts', 'tabs', 'toggles', 'inputs', 'other']),
  body('html').notEmpty().withMessage('HTML code is required').isLength({ max: 100000 }),
  body('css').notEmpty().withMessage('CSS code is required').isLength({ max: 100000 }),
  body('js').optional().isString().isLength({ max: 100000 }),
  body('author').optional().trim().isLength({ max: 50 }),
  body('tags').optional().isArray({ max: 10 }),
  body('tags.*').optional().isString().trim().isLength({ max: 30 }),
  handleValidation
], async (req, res) => {
  try {
    const { title, description, category, html, css, js, author, tags } = req.body;
    const component = await Component.create({
      title, description, category, html, css,
      js: js || '',
      author: author || req.user.name || 'Anonymous',
      tags: tags || []
    });

    res.status(201).json({ data: component });
  } catch (error) {
    console.error('Error creating component:', error);
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map(e => e.message).join(', ');
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: 'Failed to create component' });
  }
});

// PATCH /api/components/:id/like - Toggle like (requires login)
router.patch('/:id/like', requireAuth, [
  param('id').isMongoId().withMessage('Invalid component ID'),
  handleValidation
], async (req, res) => {
  try {
    const userId = req.user._id;
    const component = await Component.findById(req.params.id);
    if (!component) return res.status(404).json({ error: 'Component not found' });

    const alreadyLiked = component.likedBy.some(id => id.toString() === userId.toString());

    if (alreadyLiked) {
      // Unlike
      component.likedBy.pull(userId);
      component.likes = Math.max(0, component.likes - 1);
      await User.findByIdAndUpdate(userId, { $pull: { likedComponents: component._id } });
    } else {
      // Like
      component.likedBy.push(userId);
      component.likes += 1;
      await User.findByIdAndUpdate(userId, { $addToSet: { likedComponents: component._id } });
    }

    await component.save();
    res.json({ data: { likes: component.likes, hasLiked: !alreadyLiked } });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Failed to update like' });
  }
});

// PATCH /api/components/:id/save - Toggle save (requires login)
router.patch('/:id/save', requireAuth, [
  param('id').isMongoId().withMessage('Invalid component ID'),
  handleValidation
], async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const alreadySaved = user.savedComponents.some(id => id.toString() === req.params.id);

    if (alreadySaved) {
      await User.findByIdAndUpdate(userId, { $pull: { savedComponents: req.params.id } });
    } else {
      await User.findByIdAndUpdate(userId, { $addToSet: { savedComponents: req.params.id } });
    }

    res.json({ data: { hasSaved: !alreadySaved } });
  } catch (error) {
    console.error('Error toggling save:', error);
    res.status(500).json({ error: 'Failed to update save' });
  }
});

// DELETE /api/components/:id
router.delete('/:id', adminGuard, [
  param('id').isMongoId().withMessage('Invalid component ID'),
  handleValidation
], async (req, res) => {
  try {
    const component = await Component.findByIdAndDelete(req.params.id);
    if (!component) {
      return res.status(404).json({ error: 'Component not found' });
    }
    res.json({ message: 'Component deleted successfully' });
  } catch (error) {
    console.error('Error deleting component:', error);
    res.status(500).json({ error: 'Failed to delete component' });
  }
});

module.exports = router;
