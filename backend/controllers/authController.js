import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { uploadToCloudinary } from '../utils/uploadToCloudinary.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'freelancer',
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && !user.isBlocked && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        earnings: user.earnings,
        rating: user.rating,
        reviewCount: user.reviewCount,
        token: generateToken(user._id),
      });
    } else if (user && user.isBlocked) {
      res.status(403).json({ message: 'This account has been blocked by the Administrator.' });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get other user's public profile
// @route   GET /api/auth/profile/:id
// @access  Public
export const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      const { bio, skills, education, experience, portfolio, github, linkedin, name } = req.body;

      if (name) user.name = name;

      user.profile.bio = bio !== undefined ? bio : user.profile.bio;
      user.profile.github = github !== undefined ? github : user.profile.github;
      user.profile.linkedin = linkedin !== undefined ? linkedin : user.profile.linkedin;

      if (skills) {
        // Handle incoming skills as array or parsed JSON
        user.profile.skills = Array.isArray(skills) ? skills : JSON.parse(skills);
      }

      if (education) {
        user.profile.education = Array.isArray(education) ? education : JSON.parse(education);
      }

      if (experience) {
        user.profile.experience = Array.isArray(experience) ? experience : JSON.parse(experience);
      }

      if (portfolio) {
        user.profile.portfolio = Array.isArray(portfolio) ? portfolio : JSON.parse(portfolio);
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        profile: updatedUser.profile,
        earnings: updatedUser.earnings,
        rating: updatedUser.rating,
        reviewCount: updatedUser.reviewCount,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload user avatar
// @route   POST /api/auth/avatar
// @access  Private
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer, 'studentgig/avatars');
    
    const user = await User.findById(req.user._id);
    if (user) {
      user.profile.avatar = uploadResult.secure_url;
      await user.save();
      res.json({ avatar: uploadResult.secure_url });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Forgot Password Mock Request
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'Email address not found' });
    }

    // Generate a simple mock reset code
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    
    console.log(`[PASS_RESET_MOCK] Reset Code for ${email} is: ${resetToken}`);

    res.json({ 
      message: 'Password reset link/code has been generated.',
      resetToken, // Return resetToken directly to frontend for mock simplicity in local testing
      email 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset Password Mock Action
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const { email, token, newPassword } = req.body;

  try {
    if (!email || !token || !newPassword) {
      return res.status(400).json({ message: 'Please provide all details' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // In mock, any valid 6 digit token works
    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
