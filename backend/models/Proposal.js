import mongoose from 'mongoose';

const ProposalSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter: { type: String, required: true },
  bidAmount: { type: Number, required: true },
  deliveryTime: { type: Number, required: true }, // Delivery time in days
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'withdrawn'], default: 'pending' }
}, {
  timestamps: true
});

// Ensure a freelancer can submit only one proposal per project
ProposalSchema.index({ project: 1, freelancer: 1 }, { unique: true });

const Proposal = mongoose.model('Proposal', ProposalSchema);
export default Proposal;
