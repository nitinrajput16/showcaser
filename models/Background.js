const mongoose = require('mongoose');

const backgroundSchema = new mongoose.Schema({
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
    enum: ['gradients', 'patterns', 'animated', 'glassmorphism', 'neumorphism', 'mesh', 'geometric', 'abstract', 'other'],
    lowercase: true
  },
  css: {
    type: String,
    required: [true, 'CSS code is required'],
    maxlength: [100000, 'CSS code cannot exceed 100,000 characters']
  },
  html: {
    type: String,
    default: '',
    maxlength: [100000, 'HTML code cannot exceed 100,000 characters']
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

backgroundSchema.index({ category: 1 });
backgroundSchema.index({ tags: 1 });
backgroundSchema.index({ featured: -1, createdAt: -1 });
backgroundSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Background', backgroundSchema);
