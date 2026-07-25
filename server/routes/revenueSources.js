const express = require('express');
const router = express.Router();
const RevenueSource = require('../models/RevenueSource');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const sources = await RevenueSource.find().sort({ createdAt: -1 });
    res.json(sources);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const source = new RevenueSource({
      ...req.body,
      userId: req.user._id
    });
    await source.save();
    res.status(201).json(source);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const source = await RevenueSource.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!source) {
      return res.status(404).json({ message: 'Revenue source not found' });
    }
    res.json(source);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const source = await RevenueSource.findByIdAndDelete(req.params.id);
    if (!source) {
      return res.status(404).json({ message: 'Revenue source not found' });
    }
    res.json({ message: 'Revenue source deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
