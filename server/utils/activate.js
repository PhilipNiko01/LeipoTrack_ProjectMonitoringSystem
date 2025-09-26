import express from 'express';
import User from '../models/userModel.js';

const router = express.Router();

router.get('/api/activate/:token', async (req, res) => {
  const { token } = req.params;
  // Implement activation logic here
  try {
    const user = await User.findOneAndUpdate(
      { activationToken: token },
      { isActive: true },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'Invalid or expired token.' });
    }
    res.json({ message: 'Account activated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
