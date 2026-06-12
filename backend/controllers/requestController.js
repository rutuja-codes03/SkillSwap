const SwapRequest = require('../models/SwapRequest');
const SwapSession = require('../models/SwapSession');

// POST /api/requests
const sendRequest = async (req, res) => {
  try {
    const { receiver, message, skillOffered, skillWanted } = req.body;
    if (!receiver || !skillOffered || !skillWanted)
      return res.status(400).json({ message: 'receiver, skillOffered, skillWanted required' });

    // Prevent duplicate pending request
    const existing = await SwapRequest.findOne({
      sender: req.user._id,
      receiver,
      status: 'pending',
    });
    if (existing) return res.status(400).json({ message: 'A pending request already exists' });

    const request = await SwapRequest.create({
      sender: req.user._id,
      receiver,
      message,
      skillOffered,
      skillWanted,
    });
    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/requests/sent
const getSentRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({ sender: req.user._id })
      .populate('receiver', 'name profilePic canTeach avgRating')
      .sort('-createdAt');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/requests/received
const getReceivedRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({ receiver: req.user._id })
      .populate('sender', 'name profilePic canTeach avgRating')
      .sort('-createdAt');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/requests/:id/accept
const acceptRequest = async (req, res) => {
  try {
    const request = await SwapRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.receiver.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    if (request.status !== 'pending')
      return res.status(400).json({ message: 'Request is no longer pending' });

    request.status = 'accepted';
    await request.save();

    const session = await SwapSession.create({
      request: request._id,
      userA: request.sender,
      userB: request.receiver,
    });

    res.json({ request, session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/requests/:id/reject
const rejectRequest = async (req, res) => {
  try {
    const request = await SwapRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.receiver.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    if (request.status !== 'pending')
      return res.status(400).json({ message: 'Request is no longer pending' });

    request.status = 'rejected';
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { sendRequest, getSentRequests, getReceivedRequests, acceptRequest, rejectRequest };
