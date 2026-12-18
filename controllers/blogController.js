const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const BlogPost = require('../models/BlogPost');
const Product = require('../models/Product');
const { initialBlogPosts } = require('../data/defaultBlogs');

let seedPromise = null;

const ensureBlogsSeeded = async () => {
  const count = await BlogPost.countDocuments();
  if (count > 0) return;

  if (!seedPromise) {
    seedPromise = BlogPost.insertMany(initialBlogPosts, { ordered: false })
      .catch((err) => {
        if (err?.code !== 11000) {
          throw err;
        }
      })
      .finally(() => {
        seedPromise = null;
      });
  }

  await seedPromise;
};

// @desc    Get all published blog posts (with optional category/search filters)
// @route   GET /api/blogs
// @access  Public
const getBlogs = asyncHandler(async (req, res) => {
  await ensureBlogsSeeded();

  const { category, search, limit } = req.query;
  const query = { isPublished: true };

  if (category && category !== 'All') {
    query.category = category;
  }

  if (search && search.trim()) {
    const keyword = search.trim();
    query.$or = [
      { title: { $regex: keyword, $options: 'i' } },
      { excerpt: { $regex: keyword, $options: 'i' } },
      { category: { $regex: keyword, $options: 'i' } },
    ];
  }

  const limitNum = limit ? Math.max(1, parseInt(limit, 10) || 20) : 50;

  const [posts, distinctCategories] = await Promise.all([
    BlogPost.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .limit(limitNum)
      .lean(),
    BlogPost.distinct('category', { isPublished: true }),
  ]);

  res.json({
    success: true,
    total: posts.length,
    categories: ['All', ...distinctCategories.filter(Boolean)],
    posts,
  });
});

// @desc    Get single blog post by slug or id (+ live recommended service & related posts)
// @route   GET /api/blogs/:slug
// @access  Public
const getBlogPost = asyncHandler(async (req, res) => {
  await ensureBlogsSeeded();

  const idOrSlug = req.params.slug;
  const filter = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }], isPublished: true }
    : { slug: idOrSlug, isPublished: true };

  const post = await BlogPost.findOneAndUpdate(
    filter,
    { $inc: { views: 1 } },
    { new: true }
  ).lean();

  if (!post) {
    res.status(404);
    throw new Error('Blog article not found');
  }

  const [recommendedServiceDoc, relatedPosts] = await Promise.all([
    post.recommendedServiceSlug
      ? Product.findOne({ slug: post.recommendedServiceSlug, isActive: true })
          .select('name slug price discountPrice duration')
          .lean()
      : Promise.resolve(null),
    BlogPost.find({ _id: { $ne: post._id }, isPublished: true })
      .sort({ featured: -1, createdAt: -1 })
      .limit(3)
      .select('title slug category readTime publishedAt image')
      .lean(),
  ]);

  const recommendedService = recommendedServiceDoc
    ? {
        name: recommendedServiceDoc.name,
        slug: recommendedServiceDoc.slug,
        price:
          typeof recommendedServiceDoc.discountPrice === 'number' &&
          recommendedServiceDoc.discountPrice > 0 &&
          recommendedServiceDoc.discountPrice < recommendedServiceDoc.price
            ? recommendedServiceDoc.discountPrice
            : recommendedServiceDoc.price,
        duration: recommendedServiceDoc.duration,
      }
    : null;

  res.json({
    success: true,
    post: {
      ...post,
      recommendedService,
    },
    relatedPosts,
  });
});

// @desc    Get all blog posts for admin (including drafts)
// @route   GET /api/blogs/admin/all
// @access  Admin
const getAdminBlogs = asyncHandler(async (_req, res) => {
  await ensureBlogsSeeded();
  const posts = await BlogPost.find({})
    .sort({ featured: -1, createdAt: -1 })
    .lean();

  res.json({ success: true, total: posts.length, posts });
});

// @desc    Create a blog post
// @route   POST /api/blogs
// @access  Admin
const createBlogPost = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.author?.name && !payload.author.initials) {
    payload.author.initials = payload.author.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'CC';
  }
  const post = await BlogPost.create(payload);
  res.status(201).json({ success: true, post });
});

// @desc    Update a blog post
// @route   PUT /api/blogs/:id
// @access  Admin
const updateBlogPost = asyncHandler(async (req, res) => {
  const post = await BlogPost.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!post) {
    res.status(404);
    throw new Error('Blog article not found');
  }

  res.json({ success: true, post });
});

// @desc    Delete a blog post
// @route   DELETE /api/blogs/:id
// @access  Admin
const deleteBlogPost = asyncHandler(async (req, res) => {
  const post = await BlogPost.findByIdAndDelete(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Blog article not found');
  }

  res.json({ success: true, message: 'Blog article removed' });
});

module.exports = {
  getBlogs,
  getAdminBlogs,
  getBlogPost,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
};
