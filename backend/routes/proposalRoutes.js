import express from 'express';
import { 
  submitProposal, 
  getProjectProposals, 
  getFreelancerProposals, 
  updateProposalStatus 
} from '../controllers/proposalController.js';
import { protect, freelancer, client } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, freelancer, submitProposal);

router.get('/my-proposals', protect, freelancer, getFreelancerProposals);
router.get('/project/:projectId', protect, getProjectProposals);
router.put('/:id', protect, updateProposalStatus);

export default router;
