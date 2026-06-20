import express from 'express';
import { 
  getDashboardStats, 
  getUsers, 
  blockUnblockUser, 
  getDisputedProjects 
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, admin, getDashboardStats);
router.get('/users', protect, admin, getUsers);
router.put('/users/:id/block', protect, admin, blockUnblockUser);
router.get('/disputes', protect, admin, getDisputedProjects);

export default router;
