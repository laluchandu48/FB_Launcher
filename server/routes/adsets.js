const express = require('express');
const router = express.Router();
const AdSet = require('../models/AdSet');
const { auth } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const adSets = await AdSet.find().populate('campaignId').sort({ createdAt: -1 });
    res.json(adSets);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const adSet = await AdSet.findById(req.params.id).populate('campaignId');
    if (!adSet) {
      return res.status(404).json({ message: 'Ad Set not found' });
    }
    res.json(adSet);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const adSet = new AdSet({
      ...req.body,
      userId: req.user._id
    });
    await adSet.save();
    res.status(201).json(adSet);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const adSet = await AdSet.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!adSet) {
      return res.status(404).json({ message: 'Ad Set not found' });
    }
    res.json(adSet);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const adSet = await AdSet.findByIdAndDelete(req.params.id);
    if (!adSet) {
      return res.status(404).json({ message: 'Ad Set not found' });
    }
    res.json({ message: 'Ad Set deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
