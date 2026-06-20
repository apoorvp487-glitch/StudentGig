import crypto from 'crypto';
import razorpay from '../config/razorpay.js';
import Payment from '../models/Payment.js';
import Project from '../models/Project.js';
import Proposal from '../models/Proposal.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Create a Razorpay Order
// @route   POST /api/payments/order
// @access  Private/Client
export const createOrder = async (req, res) => {
  const { projectId, proposalId } = req.body;

  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const proposal = await Proposal.findById(proposalId).populate('freelancer');
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    // Check project client matches req.user
    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to hire for this project' });
    }

    const amountInPaise = Math.round(proposal.bidAmount * 100);

    let order;
    
    // Check if Razorpay is in placeholder/mock mode
    const isMock = !process.env.RAZORPAY_KEY_ID || 
                   process.env.RAZORPAY_KEY_ID.includes('placeholder') || 
                   process.env.RAZORPAY_KEY_ID.startsWith('rzp_test_yourkeyid');

    if (isMock) {
      // Mock Razorpay Order Creation
      order = {
        id: `mock_order_${Math.random().toString(36).substring(2, 11)}`,
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${project._id}`,
        status: 'created'
      };
    } else {
      const options = {
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${project._id}`,
      };
      order = await razorpay.orders.create(options);
    }

    // Create pending payment log
    await Payment.create({
      orderId: order.id,
      project: projectId,
      client: req.user._id,
      freelancer: proposal.freelancer._id,
      amount: proposal.bidAmount,
      status: 'pending',
    });

    res.json({
      order,
      freelancer: {
        _id: proposal.freelancer._id,
        name: proposal.freelancer.name,
      },
      proposalId: proposal._id,
      isMock
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Razorpay Signature & Escrow funds
// @route   POST /api/payments/verify
// @access  Private/Client
export const verifyPayment = async (req, res) => {
  const { 
    razorpay_order_id, 
    razorpay_payment_id, 
    razorpay_signature, 
    projectId, 
    proposalId,
    isMockFlow
  } = req.body;

  try {
    const payment = await Payment.findOne({ orderId: razorpay_order_id });
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    const isMock = isMockFlow || 
                   !process.env.RAZORPAY_KEY_SECRET || 
                   process.env.RAZORPAY_KEY_SECRET.includes('placeholder');

    if (!isMock) {
      // Verify signature in production
      const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
      hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
      const generated_signature = hmac.digest('hex');

      if (generated_signature !== razorpay_signature) {
        payment.status = 'failed';
        await payment.save();
        return res.status(400).json({ message: 'Payment verification failed (Invalid signature)' });
      }
    }

    // Update payment record
    payment.paymentId = razorpay_payment_id || 'mock_pay_id';
    payment.signature = razorpay_signature || 'mock_sig';
    payment.status = 'escrowed';
    await payment.save();

    // Update project status to ongoing and bind freelancer
    const project = await Project.findById(projectId);
    project.status = 'ongoing';
    project.hiredFreelancer = payment.freelancer;
    await project.save();

    // Update proposal status
    const proposal = await Proposal.findById(proposalId);
    proposal.status = 'accepted';
    await proposal.save();

    // Reject other proposals for this project
    await Proposal.updateMany(
      { project: projectId, _id: { $ne: proposalId } },
      { status: 'rejected' }
    );

    // Send notifications
    await Notification.create({
      recipient: payment.freelancer,
      sender: payment.client,
      type: 'payment_update',
      message: `You have been hired for "${project.title}". Escrow payment of ₹${payment.amount} has been secured.`,
      link: `/work/${project._id}`
    });

    res.json({
      message: 'Payment verified and escrowed successfully',
      payment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Release Escrow Payment (Client marks project as completed)
// @route   POST /api/payments/release/:projectId
// @access  Private/Client
export const releasePayment = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to release funds for this project' });
    }

    const payment = await Payment.findOne({ project: project._id, status: 'escrowed' });
    if (!payment) {
      return res.status(404).json({ message: 'Escrow payment not found or already released/refunded' });
    }

    // Release funds
    payment.status = 'released';
    await payment.save();

    // Complete project
    project.status = 'completed';
    await project.save();

    // Credit freelancer earnings
    const freelancer = await User.findById(payment.freelancer);
    freelancer.earnings += payment.amount;
    await freelancer.save();

    // Send Notification
    await Notification.create({
      recipient: payment.freelancer,
      sender: req.user._id,
      type: 'payment_update',
      message: `Payment of ₹${payment.amount} has been released to your account for "${project.title}"!`,
      link: `/earnings`
    });

    res.json({ message: 'Payment released successfully to the freelancer', payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Refund Payment (Admin-mediated cancel/dispute resolution)
// @route   POST /api/payments/refund/:projectId
// @access  Private
export const refundPayment = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only allow admin or the client to refund depending on dispute rules (let's check admin or client authorization)
    const isClient = project.client.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const payment = await Payment.findOne({ project: project._id, status: 'escrowed' });
    if (!payment) {
      return res.status(404).json({ message: 'Escrow payment not found to refund' });
    }

    payment.status = 'refunded';
    await payment.save();

    project.status = 'cancelled';
    await project.save();

    // Send Notification to freelancer and client
    await Notification.create({
      recipient: payment.freelancer,
      sender: req.user._id,
      type: 'payment_update',
      message: `The project "${project.title}" was cancelled and the escrow has been refunded to the client.`,
      link: `/proposals`
    });

    await Notification.create({
      recipient: payment.client,
      sender: req.user._id,
      type: 'payment_update',
      message: `Your payment of ₹${payment.amount} for "${project.title}" has been refunded.`,
      link: `/dashboard`
    });

    res.json({ message: 'Escrow refunded successfully to the client', payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Transaction History
// @route   GET /api/payments/transactions
// @access  Private
export const getTransactionHistory = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'client') {
      query.client = req.user._id;
    } else if (req.user.role === 'freelancer') {
      query.freelancer = req.user._id;
    }

    const transactions = await Payment.find(query)
      .populate('project', 'title')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
