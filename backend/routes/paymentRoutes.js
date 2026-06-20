import express from 'express';
import { 
  createOrder, 
  verifyPayment, 
  releasePayment, 
  refundPayment, 
  getTransactionHistory 
} from '../controllers/paymentController.js';
import { protect, client } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/order', protect, client, createOrder);
router.post('/verify', protect, client, verifyPayment);
router.post('/release/:projectId', protect, client, releasePayment);
router.post('/refund/:projectId', protect, refundPayment);
router.get('/transactions', protect, getTransactionHistory);

export default router;
