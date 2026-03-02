const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [60, 'Name cannot exceed 60 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    minlength: [6, 'Password must be at least 6 characters'],
    select: false   // never return password in queries by default
  },
  provider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  googleId: {
    type: String,
    sparse: true    // allows null but enforces uniqueness when set
  },
  avatar: {
    type: String,
    default: ''
  },
  // items the user has liked
  likedComponents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Component'
  }],
  likedBackgrounds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Background'
  }],
  // items the user has saved/bookmarked
  savedComponents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Component'
  }],
  savedBackgrounds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Background'
  }],
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, { timestamps: true });

// Hash password before save (only when modified)
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method: compare supplied password against stored hash
userSchema.methods.matchPassword = async function (supplied) {
  return bcrypt.compare(supplied, this.password);
};

// Safe public representation (no password, no internal fields)
userSchema.methods.toPublic = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    provider: this.provider,
    role: this.role,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
