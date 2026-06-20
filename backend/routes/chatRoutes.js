import express from 'express';
import { 
  accessChat, 
  getChats, 
  getMessages, 
  sendMessage,
  uploadAttachment
} from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, accessChat)
  .get(protect, getChats);

router.post('/upload', protect, upload.single('file'), uploadAttachment);
router.get('/:chatId/messages', protect, getMessages);
router.post('/message', protect, sendMessage);

export default router;
