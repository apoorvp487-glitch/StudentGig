import User from '../models/User.js';
import Project from '../models/Project.js';
import Payment from '../models/Payment.js';
import Proposal from '../models/Proposal.js';

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalFreelancers = await User.countDocuments({ role: 'freelancer' });
    const totalClients = await User.countDocuments({ role: 'client' });

    const totalProjects = await Project.countDocuments({});
    const openProjects = await Project.countDocuments({ status: 'open' });
    const ongoingProjects = await Project.countDocuments({ status: 'ongoing' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    const cancelledProjects = await Project.countDocuments({ status: 'cancelled' });

    // Financial calculations
    const payments = await Payment.find({});
    
    let totalEscrow = 0;
    let totalPayouts = 0;
    let totalVolume = 0;

    payments.forEach(payment => {
      if (payment.status === 'escrowed') {
        totalEscrow += payment.amount;
        totalVolume += payment.amount;
      } else if (payment.status === 'released') {
        totalPayouts += payment.amount;
        totalVolume += payment.amount;
      } else if (payment.status === 'refunded') {
        totalVolume += payment.amount;
      }
    });

    // Projects by Category aggregation
    const categoryStats = await Project.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // System growth stats (Users registered per month in last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      users: {
        total: totalUsers,
        freelancers: totalFreelancers,
        clients: totalClients
      },
      projects: {
        total: totalProjects,
        open: openProjects,
        ongoing: ongoingProjects,
        completed: completedProjects,
        cancelled: cancelledProjects
      },
      finance: {
        totalEscrow,
        totalPayouts,
        totalVolume,
        commissionPlatform: Math.round(totalPayouts * 0.1) // Assume 10% hypothetical fee
      },
      categoryStats,
      userGrowth
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (with search and role filter)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const { search, role, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (role) {
      query.role = role;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      users,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Block or Unblock a user
// @route   PUT /api/admin/users/:id/block
// @access  Private/Admin
export const blockUnblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Administrators cannot be blocked' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({ 
      message: `User has been successfully ${user.isBlocked ? 'blocked' : 'unblocked'}`, 
      user 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get ongoing projects (for dispute monitoring)
// @route   GET /api/admin/disputes
// @access  Private/Admin
export const getDisputedProjects = async (req, res) => {
  try {
    const projects = await Project.find({ status: 'ongoing' })
      .populate('client', 'name email')
      .populate('hiredFreelancer', 'name email')
      .sort({ updatedAt: 1 });

    // Find associated payments
    const projectsWithPayments = await Promise.all(
      projects.map(async (project) => {
        const payment = await Payment.findOne({ project: project._id, status: 'escrowed' });
        return {
          project,
          payment
        };
      })
    );

    res.json(projectsWithPayments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
