import Review from '../models/Review.js';
import Project from '../models/Project.js';

// @desc    Create a review for a completed project
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
  const { projectId, revieweeId, rating, comment } = req.body;

  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Verify project status is completed
    if (project.status !== 'completed') {
      return res.status(400).json({ message: 'Reviews can only be written for completed projects' });
    }

    // Check project association
    const isClient = project.client.toString() === req.user._id.toString();
    const isFreelancer = project.hiredFreelancer && project.hiredFreelancer.toString() === req.user._id.toString();

    if (!isClient && !isFreelancer) {
      return res.status(403).json({ message: 'You are not authorized to review this project' });
    }

    // Check reviewee matching
    const expectedReviewee = isClient ? project.hiredFreelancer.toString() : project.client.toString();
    if (expectedReviewee !== revieweeId) {
      return res.status(400).json({ message: 'You can only review the other participant of this project' });
    }

    // Check if review already exists
    const reviewExists = await Review.findOne({
      reviewer: req.user._id,
      project: projectId
    });

    if (reviewExists) {
      return res.status(400).json({ message: 'You have already reviewed this project' });
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewee: revieweeId,
      project: projectId,
      rating,
      comment
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reviews for a user
// @route   GET /api/reviews/user/:userId
// @access  Public
export const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name profile.avatar')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
