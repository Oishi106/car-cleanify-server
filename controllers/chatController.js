const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');

// @desc    Get logged-in member's conversation messages
// @route   GET /api/chat/my
// @access  Private
const getMyMessages = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await ChatMessage.updateMany(
    { user: userId, senderRole: 'admin', readByUser: false },
    { $set: { readByUser: true } }
  );

  const messages = await ChatMessage.find({ user: userId })
    .populate('orderRef', '_id status totalPrice scheduledDate items')
    .sort({ createdAt: 1 })
    .limit(200);

  res.json({ success: true, messages });
});

// @desc    Send a chat message (Member -> Admin or Admin -> Member)
// @route   POST /api/chat
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { text, targetUserId, orderRef, audioUrl, audioDuration } = req.body;
  const trimmedText = typeof text === 'string' ? text.trim() : '';
  const trimmedAudioUrl = typeof audioUrl === 'string' ? audioUrl.trim() : '';

  if (!trimmedText && !trimmedAudioUrl) {
    res.status(400);
    throw new Error('Message text or voice recording is required');
  }

  const isAdmin = req.user.role === 'admin';
  let conversationUserId = req.user._id;

  if (isAdmin) {
    if (!targetUserId || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      res.status(400);
      throw new Error('Valid targetUserId is required to reply to a customer');
    }
    const targetUser = await User.findById(targetUserId).select('_id');
    if (!targetUser) {
      res.status(404);
      throw new Error('Customer account not found');
    }
    conversationUserId = targetUser._id;
  }

  const created = await ChatMessage.create({
    user: conversationUserId,
    sender: req.user._id,
    senderRole: isAdmin ? 'admin' : 'user',
    senderName: req.user.name || req.user.email,
    messageType: trimmedAudioUrl ? 'voice' : 'text',
    text: trimmedText,
    audioUrl: trimmedAudioUrl,
    audioDuration: Number(audioDuration || 0),
    orderRef: orderRef && mongoose.Types.ObjectId.isValid(orderRef) ? orderRef : null,
    readByAdmin: isAdmin,
    readByUser: !isAdmin,
  });

  const populated = await ChatMessage.findById(created._id).populate(
    'orderRef',
    '_id status totalPrice scheduledDate items'
  );

  const io = req.app.get('io');
  if (io) {
    const threadId = String(conversationUserId);
    const payload = { threadId, message: populated };
    io.to(`user:${threadId}`).emit('chat:new_message', payload);
    io.to('admins').emit('chat:new_message', payload);
  }

  res.status(201).json({ success: true, message: populated });
});

// @desc    Mark messages read for current viewer
// @route   PUT /api/chat/read
// @access  Private
const markThreadRead = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const targetId = isAdmin ? req.body?.targetUserId : req.user._id;

  if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
    res.status(400);
    throw new Error('Valid conversation user ID is required');
  }

  if (isAdmin) {
    await ChatMessage.updateMany(
      { user: targetId, senderRole: 'user', readByAdmin: false },
      { $set: { readByAdmin: true } }
    );
  } else {
    await ChatMessage.updateMany(
      { user: targetId, senderRole: 'admin', readByUser: false },
      { $set: { readByUser: true } }
    );
  }

  const io = req.app.get('io');
  if (io) {
    io.to('admins').emit('chat:thread_read', { threadId: String(targetId) });
  }

  res.json({ success: true });
});

// @desc    Get all customer support threads (Admin)
// @route   GET /api/chat/threads
// @access  Private/Admin
const getAdminThreads = asyncHandler(async (_req, res) => {
  const grouped = await ChatMessage.aggregate([
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: '$user',
        lastMessage: { $last: '$text' },
        lastMessageType: { $last: '$messageType' },
        lastMessageAt: { $last: '$createdAt' },
        lastSenderRole: { $last: '$senderRole' },
        totalMessages: { $sum: 1 },
        unreadCount: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$senderRole', 'user'] }, { $eq: ['$readByAdmin', false] }] },
              1,
              0,
            ],
          },
        },
      },
    },
    { $sort: { lastMessageAt: -1 } },
  ]);

  const userIds = grouped.map((g) => g._id);
  const users = await User.find({ _id: { $in: userIds } }).select('name email phone role');
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const threads = grouped
    .map((entry) => {
      const userDoc = userMap.get(String(entry._id));
      if (!userDoc) return null;
      return {
        userId: String(entry._id),
        user: userDoc,
        lastMessage:
          entry.lastMessage || (entry.lastMessageType === 'voice' ? 'Voice message' : ''),
        lastMessageType: entry.lastMessageType || 'text',
        lastMessageAt: entry.lastMessageAt,
        lastSenderRole: entry.lastSenderRole,
        totalMessages: entry.totalMessages,
        unreadCount: entry.unreadCount,
      };
    })
    .filter(Boolean);

  res.json({ success: true, threads });
});

// @desc    Get messages for a specific customer thread (Admin)
// @route   GET /api/chat/threads/:userId
// @access  Private/Admin
const getThreadMessages = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    res.status(400);
    throw new Error('Invalid customer ID');
  }

  await ChatMessage.updateMany(
    { user: userId, senderRole: 'user', readByAdmin: false },
    { $set: { readByAdmin: true } }
  );

  const messages = await ChatMessage.find({ user: userId })
    .populate('orderRef', '_id status totalPrice scheduledDate items')
    .sort({ createdAt: 1 })
    .limit(200);

  const io = req.app.get('io');
  if (io) {
    io.to('admins').emit('chat:thread_read', { threadId: String(userId) });
  }

  res.json({ success: true, messages });
});

module.exports = {
  getMyMessages,
  sendMessage,
  markThreadRead,
  getAdminThreads,
  getThreadMessages,
};
