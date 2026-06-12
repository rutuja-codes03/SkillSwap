const SwapSession = require('../models/SwapSession');

// GET /api/sessions
const getSessions = async (req, res) => {
  try {
    const sessions = await SwapSession.find({
      $or: [{ userA: req.user._id }, { userB: req.user._id }],
    })
      .populate('userA', 'name profilePic')
      .populate('userB', 'name profilePic')
      .populate('request', 'skillOffered skillWanted')
      .sort('-createdAt');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/sessions/:id/schedule
const scheduleSession = async (req, res) => {
  try {
    const { scheduledAt, platform, meetLink } = req.body;
    const session = await SwapSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const isParticipant =
      session.userA.toString() === req.user._id.toString() ||
      session.userB.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });

    if (scheduledAt) session.scheduledAt = scheduledAt;
    if (platform) session.platform = platform;
    if (meetLink) session.meetLink = meetLink;

    const updated = await session.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/sessions/:id/complete
const completeSession = async (req, res) => {
  try {
    const session = await SwapSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const isParticipant =
      session.userA.toString() === req.user._id.toString() ||
      session.userB.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });

    session.status = 'completed';
    const updated = await session.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSessions, scheduleSession, completeSession };
