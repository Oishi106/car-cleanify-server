const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');

const uploadsDir = path.join(__dirname, '..', 'uploads');

const cleanupVoiceFile = (audioUrl) => {
  if (!audioUrl || typeof audioUrl !== 'string') return;
  try {
    const cleanPath = audioUrl.split('?')[0];
    if (!cleanPath.includes('/uploads/')) return;
    const filename = path.basename(cleanPath);
    if (!filename) return;
    const fullPath = path.join(uploadsDir, filename);
    if (fullPath.startsWith(uploadsDir) && fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Ignore cleanup errors so message unsend never fails on missing file
  }
};

// @desc    Get logged-in member's conversation messages
// @route   GET /api/chat/my
// @access  Private
const getMyMessages = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await ChatMessage.updateMany(
    { user: userId, senderRole: 'admin', readByUser: false },
    { $set: { readByUser: true } }
  );

  const messages = await ChatMessage.find({
    user: userId,
    deletedFor: { $ne: req.user._id },
  })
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
const getAdminThreads = asyncHandler(async (req, res) => {
  const grouped = await ChatMessage.aggregate([
    { $match: { deletedFor: { $ne: req.user._id } } },
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: '$user',
        lastMessage: { $last: '$text' },
        lastMessageType: { $last: '$messageType' },
        lastMessageDeleted: { $last: '$isDeletedForEveryone' },
        lastMessageAt: { $last: '$createdAt' },
        lastSenderRole: { $last: '$senderRole' },
        totalMessages: { $sum: 1 },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$senderRole', 'user'] },
                  { $eq: ['$readByAdmin', false] },
                  { $ne: ['$isDeletedForEveryone', true] },
                ],
              },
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
        lastMessage: entry.lastMessageDeleted
          ? 'Message was deleted'
          : entry.lastMessage || (entry.lastMessageType === 'voice' ? 'Voice message' : ''),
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

  const messages = await ChatMessage.find({
    user: userId,
    deletedFor: { $ne: req.user._id },
  })
    .populate('orderRef', '_id status totalPrice scheduledDate items')
    .sort({ createdAt: 1 })
    .limit(200);

  const io = req.app.get('io');
  if (io) {
    io.to('admins').emit('chat:thread_read', { threadId: String(userId) });
  }

  res.json({ success: true, messages });
});

// @desc    Delete message for me or unsend for everyone
// @route   DELETE /api/chat/:id?mode=me|everyone
// @access  Private
const deleteMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid message ID');
  }

  const message = await ChatMessage.findById(id);
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }

  const isAdmin = req.user.role === 'admin';
  const threadId = String(message.user);

  if (!isAdmin && threadId !== String(req.user._id)) {
    res.status(403);
    throw new Error('Not authorized to modify this conversation');
  }

  const mode = String(req.query?.mode || req.body?.mode || 'me').toLowerCase();
  const io = req.app.get('io');

  if (mode === 'everyone') {
    const isSender = String(message.sender) === String(req.user._id);
    if (!isSender) {
      res.status(403);
      throw new Error('You can only unsend your own messages');
    }

    if (!message.isDeletedForEveryone) {
      cleanupVoiceFile(message.audioUrl);
      message.isDeletedForEveryone = true;
      message.deletedAt = new Date();
      message.text = '';
      message.audioUrl = '';
      message.audioDuration = 0;
      message.orderRef = null;
      await message.save();
    }

    const payload = {
      threadId,
      messageId: String(message._id),
      mode: 'everyone',
      message,
    };

    if (io) {
      io.to(`user:${threadId}`).emit('chat:message_deleted', payload);
      io.to('admins').emit('chat:message_deleted', payload);
    }

    return res.json({ success: true, ...payload });
  }

  await ChatMessage.updateOne(
    { _id: message._id },
    { $addToSet: { deletedFor: req.user._id } }
  );

  const payload = {
    threadId,
    messageId: String(message._id),
    mode: 'me',
    actorId: String(req.user._id),
  };

  if (io) {
    io.to(`user:${String(req.user._id)}`).emit('chat:message_deleted', payload);
    if (isAdmin) {
      io.to('admins').emit('chat:message_deleted', payload);
    }
  }

  res.json({ success: true, ...payload });
});

module.exports = {
  getMyMessages,
  sendMessage,
  markThreadRead,
  getAdminThreads,
  getThreadMessages,
  deleteMessage,
};
