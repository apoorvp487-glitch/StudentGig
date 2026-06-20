import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  budget: { type: Number, required: true },
  deadline: { type: Date, required: true },
  skillsRequired: [{ type: String, required: true }],
  status: { type: String, enum: ['open', 'ongoing', 'completed', 'cancelled'], default: 'open' },
  hiredFreelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

const Project = mongoose.model('Project', ProjectSchema);
export default Project;
