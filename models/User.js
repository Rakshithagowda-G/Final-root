const mongoose = require('mongoose');

/**
 * User Schema for E-Learning Platform
 * Supports multiple user roles: ADMIN, TEACHER, STUDENT, PARENT
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Exclude from queries by default for security
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: {
        values: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
        message: '{VALUE} is not a valid role',
      },
      uppercase: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
    collection: 'users', // Explicit collection name
  }
);

// Indexes for performance optimization
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Compound index for common queries
userSchema.index({ role: 1, isActive: 1 });

/**
 * Instance method to get public user data (excludes sensitive fields)
 * @returns {Object} Public user data
 */
userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    isActive: this.isActive,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

/**
 * Static method to find active users by role
 * @param {String} role - User role
 * @returns {Promise<Array>} Array of active users
 */
userSchema.statics.findActiveByRole = function (role) {
  return this.find({ role: role.toUpperCase(), isActive: true });
};

/**
 * Static method to find user by email (including passwordHash)
 * @param {String} email - User email
 * @returns {Promise<Object|null>} User document with passwordHash
 */
userSchema.statics.findByEmailWithPassword = function (email) {
  return this.findOne({ email: email.toLowerCase() }).select('+passwordHash');
};

// Pre-save middleware to ensure email is lowercase
userSchema.pre('save', function (next) {
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase();
  }
  next();
});

// Pre-save middleware to ensure role is uppercase
userSchema.pre('save', function (next) {
  if (this.isModified('role')) {
    this.role = this.role.toUpperCase();
  }
  next();
});

const User = mongoose.model('User', userSchema);

module.exports = User;
