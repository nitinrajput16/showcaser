const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['buttons', 'cards', 'forms', 'navigation', 'modals', 'loaders', 'tooltips', 'badges', 'alerts', 'tabs', 'toggles', 'inputs', 'other'],
    lowercase: true
  },
  html: {
    type: String,
    required: [true, 'HTML code is required'],
    maxlength: [100000, 'HTML code cannot exceed 100,000 characters']
  },
  css: {
    type: String,
    required: [true, 'CSS code is required'],
    maxlength: [100000, 'CSS code cannot exceed 100,000 characters']
  },
  js: {
    type: String,
    default: '',
    maxlength: [100000, 'JS code cannot exceed 100,000 characters']
  },
  author: {
    type: String,
    trim: true,
    default: 'Anonymous'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  // legacy numeric count kept for display speed; authoritative source is likedBy.length
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

componentSchema.index({ category: 1 });
componentSchema.index({ tags: 1 });
componentSchema.index({ featured: -1, createdAt: -1 });
componentSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Component', componentSchema);
