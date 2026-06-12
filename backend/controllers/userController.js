const User = require('../models/User');

// GET /api/users/matches — users whose canTeach intersects with my wantToLearn
const getMatches = async (req, res) => {
  try {
    const me = req.user;
    const matches = await User.find({
      _id: { $ne: me._id },
      isActive: true,
      $or: [
        { canTeach: { $in: me.wantToLearn } },
        { wantToLearn: { $in: me.canTeach } },
      ],
    }).select('-password');
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { bio, profilePic, canTeach, wantToLearn, location } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (bio !== undefined) user.bio = bio;
    if (profilePic !== undefined) user.profilePic = profilePic;
    if (canTeach !== undefined) user.canTeach = canTeach;
    if (wantToLearn !== undefined) user.wantToLearn = wantToLearn;
    if (location !== undefined) user.location = location;

    const updated = await user.save();
    res.json({ ...updated.toObject(), password: undefined });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users — admin only
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/:id/toggle — admin only
const toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMatches, getUserById, updateProfile, getAllUsers, toggleUser };
