const Chat = require('../models/Chat');
const User = require('../models/User');
const Joi = require('joi');

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const { content, participants } = req.body;
    
    // Validate input
    const schema = Joi.object({
      content: Joi.string().required(),
      participants: Joi.array().items(Joi.string()).required()
    });
    
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    
    // Create message
    const message = await Chat.create({
      sender: req.user.id,
      content,
      participants,
      chatType: participants.length > 2 ? 'group' : 'oneToOne',
      deliveredTo: [req.user.id], // Sender has received it
    });
    
    // Populate sender info
    await message.populate('sender', 'name avatar isOnline');
    
    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get chat history
exports.getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Find messages between current user and specified user
    const messages = await Chat.find({
      $and: [
        { participants: { $in: [req.user.id] } },
        { participants: { $in: [userId] } }
      ]
    })
    .populate('sender', 'name avatar isOnline')
    .sort({ createdAt: 1 });
    
    // Mark messages as read
    const unreadMessages = messages.filter(
      msg => !msg.readBy.some(reader => reader.user.toString() === userId)
    );
    
    for (const message of unreadMessages) {
      if (message.sender.toString() !== userId) {
        message.readBy.push({ user: userId });
        await message.save();
      }
    }
    
    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Search messages
exports.searchMessages = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter is required'
      });
    }
    
    const messages = await Chat.find({
      content: { $regex: query, $options: 'i' },
      participants: { $in: [req.user.id] }
    })
    .populate('sender', 'name avatar isOnline')
    .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Chat.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    // Check if user is a participant
    if (!message.participants.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this message'
      });
    }
    
    // Add user to readBy array if not already there
    const alreadyRead = message.readBy.some(
      reader => reader.user.toString() === req.user.id
    );
    
    if (!alreadyRead) {
      message.readBy.push({ user: req.user.id });
      await message.save();
    }
    
    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};