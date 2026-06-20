import express from 'express';
import { 
  getNotifications, 
  markNotificationRead, 
  markAllNotificationsRead 
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getNotifications);

router.put('/mark-all-read', markAllNotificationsRead);
router.put('/:id', markNotificationRead);

export default router;
