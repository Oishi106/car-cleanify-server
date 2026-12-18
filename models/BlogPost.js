const mongoose = require('mongoose');

const blogSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    tip: { type: String, default: '' },
  },
  { _id: false }
);

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    readTime: {
      type: String,
      default: '5 min read',
    },
    publishedAt: {
      type: String,
      default: () =>
        new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
    },
    featured: {
      type: Boolean,
      default: false,
    },
    image: {
      type: String,
      default: '',
    },
    author: {
      name: { type: String, required: true, trim: true },
      role: { type: String, default: 'Studio Specialist', trim: true },
      initials: { type: String, default: 'CC', trim: true },
    },
    excerpt: {
      type: String,
      required: [true, 'Excerpt is required'],
    },
    intro: {
      type: String,
      required: [true, 'Intro paragraph is required'],
    },
    sections: {
      type: [blogSectionSchema],
      default: [],
    },
    keyTakeaways: {
      type: [String],
      default: [],
    },
    recommendedServiceSlug: {
      type: String,
      default: '',
      trim: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

blogPostSchema.pre('save', function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

module.exports = mongoose.model('BlogPost', blogPostSchema);
