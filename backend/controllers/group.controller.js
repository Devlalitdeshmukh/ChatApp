const Group = require('../models/Group');
const User = require('../models/User');
const Joi = require('joi');

// Create a new group
exports.createGroup = async (req, res) => {
  try {
    const { name, members } = req.body;
    
    // Validate input
    const schema = Joi.object({
      name: Joi.string().min(1).max(100).required(),
      members: Joi.array().items(Joi.string()).min(2).required()
    });
    
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    
    // Check if all members exist
    const users = await User.find({ _id: { $in: members } });
    if (users.length !== members.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more members do not exist'
      });
    }
    
    // Check if group with same members already exists
    const existingGroup = await Group.findOne({
      members: { $all: members, $size: members.length }
    });
    
    if (existingGroup) {
      return res.status(200).json({
        success: true,
        data: existingGroup
      });
    }
    
    // Create group
    const group = await Group.create({
      name,
      members,
      createdBy: req.user.id
    });
    
    // Populate members
    await group.populate('members', 'name email avatar isOnline');
    
    res.status(201).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get user's groups
exports.getUserGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id })
      .populate('members', 'name email avatar isOnline')
      .populate('createdBy', 'name');
    
    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Add member to group
exports.addMember = async (req, res) => {
  try {
    const { groupId, memberId } = req.body;
    
    // Validate input
    const schema = Joi.object({
      groupId: Joi.string().required(),
      memberId: Joi.string().required()
    });
    
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    
    // Check if user exists
    const user = await User.findById(memberId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update group
    const group = await Group.findByIdAndUpdate(
      groupId,
      { $addToSet: { members: memberId } },
      { new: true }
    ).populate('members', 'name email avatar isOnline');
    
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Remove member from group
exports.removeMember = async (req, res) => {
  try {
    const { groupId, memberId } = req.body;
    
    // Validate input
    const schema = Joi.object({
      groupId: Joi.string().required(),
      memberId: Joi.string().required()
    });
    
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    
    // Update group
    const group = await Group.findByIdAndUpdate(
      groupId,
      { $pull: { members: memberId } },
      { new: true }
    ).populate('members', 'name email avatar isOnline');
    
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};