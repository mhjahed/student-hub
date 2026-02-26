const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// @desc    Get user's conversations
// @route   GET /api/v1/chat/conversations
// @access  Private
const getConversations = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const userRole = req.user.role;

  let query;
  if (userRole === 'student') {
    query = { student: userId };
  } else if (userRole === 'admin') {
    query = { admin: userId };
  } else {
    query = { $or: [{ student: userId }, { admin: userId }] };
  }

  const conversations = await Conversation.find(query)
    .populate('student', 'firstName lastName avatar email')
    .populate('admin', 'firstName lastName avatar')
    .populate('country', 'name flag')
    .sort('-updatedAt');

  ApiResponse.success(res, 'Conversations retrieved', { conversations });
});

// @desc    Get or create conversation with admin
// @route   POST /api/v1/chat/conversations
// @access  Private/Student
const createConversation = asyncHandler(async (req, res, next) => {
  const { subject } = req.body;
  const studentId = req.user.id;
  const countryId = req.user.country;

  if (!countryId) {
    return next(new ApiError('You must have a country assigned to start a conversation', 400));
  }

  // Find admin for this country
  const admin = await User.findOne({
    role: 'admin',
    assignedCountry: countryId,
    isActive: true
  });

  if (!admin) {
    return next(new ApiError('No admin available for your country. Please try again later.', 404));
  }

  // Check if active conversation exists
  let conversation = await Conversation.findOne({
    student: studentId,
    admin: admin._id,
    status: 'active'
  });

  if (conversation) {
    conversation = await Conversation.findById(conversation._id)
      .populate('student', 'firstName lastName avatar email')
      .populate('admin', 'firstName lastName avatar')
      .populate('country', 'name flag');

    return ApiResponse.success(res, 'Existing conversation found', { conversation });
  }

  // Create new conversation
  conversation = await Conversation.create({
    participants: [studentId, admin._id],
    student: studentId,
    admin: admin._id,
    country: countryId,
    subject: subject || 'General Inquiry'
  });

  conversation = await Conversation.findById(conversation._id)
    .populate('student', 'firstName lastName avatar email')
    .populate('admin', 'firstName lastName avatar')
    .populate('country', 'name flag');

  // Notify admin
  await Notification.create({
    user: admin._id,
    type: 'message',
    title: 'New Conversation',
    message: `${req.user.firstName} ${req.user.lastName} started a new conversation`,
    link: `/admin/messages/${conversation._id}`
  });

  ApiResponse.created(res, 'Conversation created', { conversation });
});

// @desc    Get messages for a conversation
// @route   GET /api/v1/chat/conversations/:id/messages
// @access  Private
const getMessages = asyncHandler(async (req, res, next) => {
  const conversationId = req.params.id;
  const userId = req.user.id;

  // Verify user is part of conversation
  const conversation = await Conversation.findById(conversationId);
  
  if (!conversation) {
    return next(new ApiError('Conversation not found', 404));
  }

  if (!conversation.participants.includes(userId) && req.user.role !== 'superadmin') {
    return next(new ApiError('Not authorized to view this conversation', 403));
  }

  const messages = await Message.find({ conversation: conversationId })
    .populate('sender', 'firstName lastName avatar role')
    .sort('createdAt');

  // Mark messages as read
  const userField = req.user.role === 'student' ? 'student' : 'admin';
  await Message.updateMany(
    { conversation: conversationId, sender: { $ne: userId }, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  // Reset unread count
  await Conversation.findByIdAndUpdate(conversationId, {
    [`unreadCount.${userField}`]: 0
  });

  ApiResponse.success(res, 'Messages retrieved', { messages });
});

// @desc    Send message
// @route   POST /api/v1/chat/conversations/:id/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res, next) => {
  const conversationId = req.params.id;
  const userId = req.user.id;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return next(new ApiError('Message content is required', 400));
  }

  // Verify user is part of conversation
  const conversation = await Conversation.findById(conversationId);
  
  if (!conversation) {
    return next(new ApiError('Conversation not found', 404));
  }

  if (!conversation.participants.includes(userId)) {
    return next(new ApiError('Not authorized', 403));
  }

  // Create message
  const message = await Message.create({
    conversation: conversationId,
    sender: userId,
    content: content.trim()
  });

  const populatedMessage = await Message.findById(message._id)
    .populate('sender', 'firstName lastName avatar role');

  // Update conversation
  const recipientField = req.user.role === 'student' ? 'admin' : 'student';
  const recipientId = req.user.role === 'student' ? conversation.admin : conversation.student;

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: {
      content: content.trim().substring(0, 100),
      sender: userId,
      createdAt: new Date()
    },
    $inc: { [`unreadCount.${recipientField}`]: 1 },
    updatedAt: new Date()
  });

  // Notify recipient
  await Notification.create({
    user: recipientId,
    type: 'message',
    title: 'New Message',
    message: `${req.user.firstName}: ${content.substring(0, 50)}...`,
    link: `/dashboard/messages/${conversationId}`
  });

  ApiResponse.created(res, 'Message sent', { message: populatedMessage });
});

// @desc    Mark conversation as resolved
// @route   PUT /api/v1/chat/conversations/:id/resolve
// @access  Private/Admin
const resolveConversation = asyncHandler(async (req, res, next) => {
  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) {
    return next(new ApiError('Conversation not found', 404));
  }

  if (req.user.role === 'admin' && conversation.admin.toString() !== req.user.id) {
    return next(new ApiError('Not authorized', 403));
  }

  conversation.status = 'resolved';
  await conversation.save();

  ApiResponse.success(res, 'Conversation marked as resolved');
});

// @desc    Get unread count
// @route   GET /api/v1/chat/unread-count
// @access  Private
const getUnreadCount = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const userRole = req.user.role;

  let query;
  let unreadField;

  if (userRole === 'student') {
    query = { student: userId };
    unreadField = 'unreadCount.student';
  } else if (userRole === 'admin') {
    query = { admin: userId };
    unreadField = 'unreadCount.admin';
  } else {
    return ApiResponse.success(res, 'Unread count', { count: 0 });
  }

  const conversations = await Conversation.find(query);
  const totalUnread = conversations.reduce((sum, conv) => {
    return sum + (userRole === 'student' ? conv.unreadCount.student : conv.unreadCount.admin);
  }, 0);

  ApiResponse.success(res, 'Unread count retrieved', { count: totalUnread });
});

module.exports = {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  resolveConversation,
  getUnreadCount
};