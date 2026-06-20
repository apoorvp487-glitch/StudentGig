import Project from '../models/Project.js';
import Proposal from '../models/Proposal.js';

// @desc    Create a project
// @route   POST /api/projects
// @access  Private/Client
export const createProject = async (req, res) => {
  const { title, description, category, budget, deadline, skillsRequired } = req.body;

  try {
    const project = await Project.create({
      client: req.user._id,
      title,
      description,
      category,
      budget,
      deadline,
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : JSON.parse(skillsRequired),
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Edit a project
// @route   PUT /api/projects/:id
// @access  Private/Client
export const editProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this project' });
    }

    const { title, description, category, budget, deadline, skillsRequired, status } = req.body;

    if (title) project.title = title;
    if (description) project.description = description;
    if (category) project.category = category;
    if (budget) project.budget = budget;
    if (deadline) project.deadline = deadline;
    if (status) project.status = status;
    if (skillsRequired) {
      project.skillsRequired = Array.isArray(skillsRequired) ? skillsRequired : JSON.parse(skillsRequired);
    }

    const updatedProject = await project.save();
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private/Client
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await project.deleteOne();
    // Also delete proposals for this project
    await Proposal.deleteMany({ project: req.params.id });

    res.json({ message: 'Project and all associated proposals deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all projects (with filtering, searching, sorting, pagination)
// @route   GET /api/projects
// @access  Public
export const getProjects = async (req, res) => {
  try {
    const { 
      search, 
      skills, 
      category, 
      minBudget, 
      maxBudget, 
      sortBy, 
      order, 
      page = 1, 
      limit = 10 
    } = req.query;

    const query = { status: 'open' };

    // Search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Skills filter
    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : skills.split(',');
      query.skillsRequired = { $in: skillsArray.map(skill => new RegExp('^' + skill.trim() + '$', 'i')) };
    }

    // Budget range filter
    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = Number(minBudget);
      if (maxBudget) query.budget.$lte = Number(maxBudget);
    }

    // Sorting
    let sortObj = { createdAt: -1 };
    if (sortBy) {
      const sortOrder = order === 'asc' ? 1 : -1;
      sortObj = { [sortBy]: sortOrder };
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Project.countDocuments(query);
    const projects = await Project.find(query)
      .populate('client', 'name profile.avatar rating reviewCount')
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      projects,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project details
// @route   GET /api/projects/:id
// @access  Public
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email profile.avatar profile.bio rating reviewCount')
      .populate('hiredFreelancer', 'name email profile.avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get client's created projects
// @route   GET /api/projects/client/my-projects
// @access  Private/Client
export const getClientProjects = async (req, res) => {
  try {
    const projects = await Project.find({ client: req.user._id })
      .populate('hiredFreelancer', 'name profile.avatar rating')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get freelancer's active/ongoing/completed projects
// @route   GET /api/projects/freelancer/my-projects
// @access  Private/Freelancer
export const getFreelancerProjects = async (req, res) => {
  try {
    const projects = await Project.find({ hiredFreelancer: req.user._id })
      .populate('client', 'name profile.avatar rating')
      .sort({ updatedAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
