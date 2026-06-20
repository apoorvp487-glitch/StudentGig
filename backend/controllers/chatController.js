import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { uploadToCloudinary } from '../utils/uploadToCloudinary.js';

// @desc    Access or create a 1-to-1 chat
// @route   POST /api/chats
// @access  Private
export const accessChat = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: 'User ID parameter is required' });
  }

  try {
    // Find if chat already exists
    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, userId] }
    })
      .populate('participants', 'name email profile.avatar profile.bio rating')
      .populate('lastMessage');

    if (chat) {
      return res.json(chat);
    }

    // Create new chat
    const chatData = {
      participants: [req.user._id, userId]
    };

    const createdChat = await Chat.create(chatData);
    const fullChat = await Chat.findById(createdChat._id)
      .populate('participants', 'name email profile.avatar profile.bio rating');

    res.status(201).json(fullChat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all chats for logged-in user
// @route   GET /api/chats
// @access  Private
export const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: { $elemMatch: { $eq: req.user._id } }
    })
      .populate('participants', 'name email profile.avatar profile.bio rating')
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'sender',
          select: 'name profile.avatar'
        }
      })
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all messages for a specific chat
// @route   GET /api/chats/:chatId/messages
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Ensure logged-in user is a participant
    const isParticipant = chat.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (!isParticipant && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view messages in this chat' });
    }

    const messages = await Message.find({ chat: req.params.chatId })
      .populate('sender', 'name profile.avatar email')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a message
// @route   POST /api/chats/message
// @access  Private
export const sendMessage = async (req, res) => {
  const { chatId, text, fileUrl, fileType } = req.body;

  if (!chatId || (!text && !fileUrl)) {
    return res.status(400).json({ message: 'Chat ID and message text or file are required' });
  }

  try {
    let message = await Message.create({
      chat: chatId,
      sender: req.user._id,
      text: text || '',
      fileUrl: fileUrl || '',
      fileType: fileType || '',
      readBy: [req.user._id]
    });

    message = await message.populate('sender', 'name profile.avatar email');

    // Update last message in Chat
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message._id
    }, { new: true });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload file attachment for chat
// @route   POST /api/chats/upload
// @access  Private
export const uploadAttachment = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(450).json({ message: 'No file uploaded' });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer, 'studentgig/chat-attachments');
    const isImage = req.file.mimetype.startsWith('image/');

    res.json({
      fileUrl: uploadResult.secure_url,
      fileType: isImage ? 'image' : 'document'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
