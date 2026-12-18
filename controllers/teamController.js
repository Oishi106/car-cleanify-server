const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const TeamMember = require('../models/TeamMember');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { initialTeamMembers } = require('../data/defaultTeam');

let seedPromise = null;

const ensureTeamSeeded = async () => {
  const count = await TeamMember.countDocuments();
  if (count > 0) return;

  if (!seedPromise) {
    seedPromise = TeamMember.insertMany(initialTeamMembers, { ordered: false })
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

const formatRecommendedService = (productDoc) => {
  if (!productDoc) return null;
  const hasDiscount =
    typeof productDoc.discountPrice === 'number' &&
    productDoc.discountPrice > 0 &&
    productDoc.discountPrice < productDoc.price;

  return {
    name: productDoc.name,
    slug: productDoc.slug,
    price: hasDiscount ? productDoc.discountPrice : productDoc.price,
    duration: productDoc.duration,
  };
};

// @desc    Get all active team members (+ live studio metrics & recommended services)
// @route   GET /api/team
// @access  Public
const getTeamMembers = asyncHandler(async (_req, res) => {
  await ensureTeamSeeded();

  const [members, activeServices, totalBookings] = await Promise.all([
    TeamMember.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
    Product.find({ isActive: true })
      .select('name slug price discountPrice duration')
      .lean(),
    Order.countDocuments({ status: { $ne: 'cancelled' } }),
  ]);

  const serviceBySlug = new Map(activeServices.map((svc) => [svc.slug, svc]));

  const enrichedMembers = members.map((member) => ({
    ...member,
    recommendedService: formatRecommendedService(
      serviceBySlug.get(member.recommendedServiceSlug) || activeServices[0] || null
    ),
  }));

  const ratingSum = members.reduce((sum, m) => sum + (Number(m.rating) || 0), 0);
  const averageRating =
    members.length > 0 ? Number((ratingSum / members.length).toFixed(2)) : 0;

  res.json({
    success: true,
    total: enrichedMembers.length,
    stats: {
      totalSpecialists: enrichedMembers.length,
      totalBookings,
      averageRating,
      activeServices: activeServices.length,
    },
    members: enrichedMembers,
  });
});

// @desc    Get single team member by slug or id
// @route   GET /api/team/:slug
// @access  Public
const getTeamMember = asyncHandler(async (req, res) => {
  await ensureTeamSeeded();

  const idOrSlug = req.params.slug;
  const filter = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }], isActive: true }
    : { slug: idOrSlug, isActive: true };

  const member = await TeamMember.findOne(filter).lean();

  if (!member) {
    res.status(404);
    throw new Error('Team member not found');
  }

  const serviceDoc = member.recommendedServiceSlug
    ? await Product.findOne({ slug: member.recommendedServiceSlug, isActive: true })
        .select('name slug price discountPrice duration')
        .lean()
    : null;

  res.json({
    success: true,
    member: {
      ...member,
      recommendedService: formatRecommendedService(serviceDoc),
    },
  });
});

// @desc    Get all team members for admin (including hidden/inactive)
// @route   GET /api/team/admin/all
// @access  Admin
const getAdminTeamMembers = asyncHandler(async (_req, res) => {
  await ensureTeamSeeded();

  const [members, activeServices] = await Promise.all([
    TeamMember.find({}).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    Product.find({ isActive: true })
      .select('name slug price discountPrice duration')
      .lean(),
  ]);

  const serviceBySlug = new Map(activeServices.map((svc) => [svc.slug, svc]));
  const enrichedMembers = members.map((member) => ({
    ...member,
    recommendedService: formatRecommendedService(
      serviceBySlug.get(member.recommendedServiceSlug) || null
    ),
  }));

  res.json({ success: true, total: enrichedMembers.length, members: enrichedMembers });
});

// @desc    Create a team member
// @route   POST /api/team
// @access  Admin
const createTeamMember = asyncHandler(async (req, res) => {
  const member = await TeamMember.create(req.body);
  res.status(201).json({ success: true, member });
});

// @desc    Update a team member
// @route   PUT /api/team/:id
// @access  Admin
const updateTeamMember = asyncHandler(async (req, res) => {
  const member = await TeamMember.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!member) {
    res.status(404);
    throw new Error('Team member not found');
  }

  res.json({ success: true, member });
});

// @desc    Delete a team member
// @route   DELETE /api/team/:id
// @access  Admin
const deleteTeamMember = asyncHandler(async (req, res) => {
  const member = await TeamMember.findByIdAndDelete(req.params.id);

  if (!member) {
    res.status(404);
    throw new Error('Team member not found');
  }

  res.json({ success: true, message: 'Team member removed' });
});

module.exports = {
  getTeamMembers,
  getAdminTeamMembers,
  getTeamMember,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
};
