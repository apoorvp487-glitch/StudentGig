import express from 'express';
import { 
  createProject, 
  editProject, 
  deleteProject, 
  getProjects, 
  getProjectById, 
  getClientProjects, 
  getFreelancerProjects 
} from '../controllers/projectController.js';
import { protect, client } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, client, createProject)
  .get(getProjects);

router.get('/client/my-projects', protect, client, getClientProjects);
router.get('/freelancer/my-projects', protect, getFreelancerProjects);

router.route('/:id')
  .get(getProjectById)
  .put(protect, editProject)
  .delete(protect, deleteProject);

export default router;
