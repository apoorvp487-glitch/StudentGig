import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['freelancer', 'client', 'admin'], default: 'freelancer' },
  isBlocked: { type: Boolean, default: false },
  profile: {
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },
    skills: [{ type: String }],
    education: [{
      school: String,
      degree: String,
      year: Number
    }],
    experience: [{
      company: String,
      role: String,
      duration: String
    }],
    portfolio: [{
      title: String,
      description: String,
      link: String,
      github: String,
      image: String
    }],
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
  },
  earnings: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

UserSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);
export default User;
