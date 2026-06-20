import Proposal from '../models/Proposal.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';

// @desc    Submit a proposal for a project
// @route   POST /api/proposals
// @access  Private/Freelancer
export const submitProposal = async (req, res) => {
  const { projectId, coverLetter, bidAmount, deliveryTime } = req.body;

  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status !== 'open') {
      return res.status(400).json({ message: 'This project is no longer open for bidding' });
    }

    // Check if freelancer already submitted a proposal
    const alreadySubmitted = await Proposal.findOne({ project: projectId, freelancer: req.user._id });
    if (alreadySubmitted) {
      return res.status(400).json({ message: 'You have already submitted a proposal for this project' });
    }

    const proposal = await Proposal.create({
      project: projectId,
      freelancer: req.user._id,
      coverLetter,
      bidAmount,
      deliveryTime,
    });

    // Notify Client
    await Notification.create({
      recipient: project.client,
      sender: req.user._id,
      type: 'proposal_update',
      message: `${req.user.name} submitted a proposal of ₹${bidAmount} for your project "${project.title}"`,
      link: `/projects/${project._id}`
    });

    res.status(201).json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all proposals for a project (Client only, or Admin)
// @route   GET /api/proposals/project/:projectId
// @access  Private
export const getProjectProposals = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Ensure user is the client who created the project or an admin
    if (project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view these proposals' });
    }

    const proposals = await Proposal.find({ project: req.params.projectId })
      .populate('freelancer', 'name email profile.avatar profile.skills rating reviewCount')
      .sort({ createdAt: -1 });

    res.json(proposals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get freelancer's own proposals
// @route   GET /api/proposals/my-proposals
// @access  Private/Freelancer
export const getFreelancerProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({ freelancer: req.user._id })
      .populate({
        path: 'project',
        select: 'title budget deadline status client',
        populate: {
          path: 'client',
          select: 'name profile.avatar'
        }
      })
      .sort({ createdAt: -1 });

    res.json(proposals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update proposal status (Accept/Reject)
// @route   PUT /api/proposals/:id
// @access  Private/Client
export const updateProposalStatus = async (req, res) => {
  const { status } = req.body; // 'accepted', 'rejected'

  try {
    const proposal = await Proposal.findById(req.params.id).populate('project');
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    // Check authority
    if (proposal.project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to perform this action' });
    }

    proposal.status = status;
    await proposal.save();

    // Create Notification
    await Notification.create({
      recipient: proposal.freelancer,
      sender: req.user._id,
      type: 'proposal_update',
      message: `Your proposal for "${proposal.project.title}" has been ${status}`,
      link: `/proposals`
    });

    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
