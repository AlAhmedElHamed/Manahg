const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const { check, validationResult } = require('express-validator');

const Funnel = require('../../models/Funnel');
const FunnelVersion = require('../../models/FunnelVersion');

// @route   GET api/funnels
// @desc    Get all funnels for a user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const funnels = await Funnel.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(funnels);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/funnels/:id
// @desc    Get funnel by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id);
    
    // Check if funnel exists
    if (!funnel) {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    
    // Check user owns the funnel
    if (funnel.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    res.json(funnel);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   POST api/funnels
// @desc    Create a funnel
// @access  Private
router.post('/', [
  auth,
  [
    check('name', 'Name is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { name, description, steps, product } = req.body;
    
    // Create new funnel
    const newFunnel = new Funnel({
      name,
      description,
      steps: steps || [],
      product,
      user: req.user.id,
      status: 'draft',
      publishedVersion: 0
    });
    
    const funnel = await newFunnel.save();
    res.json(funnel);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/funnels/:id
// @desc    Update a funnel
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let funnel = await Funnel.findById(req.params.id);
    
    // Check if funnel exists
    if (!funnel) {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    
    // Check user owns the funnel
    if (funnel.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    // Update funnel
    const { name, description, steps, product, flowData } = req.body;
    
    if (name) funnel.name = name;
    if (description) funnel.description = description;
    if (steps) funnel.steps = steps;
    if (product) funnel.product = product;
    if (flowData) funnel.flowData = flowData;
    
    funnel.updatedAt = Date.now();
    
    await funnel.save();
    res.json(funnel);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/funnels/:id
// @desc    Delete a funnel
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id);
    
    // Check if funnel exists
    if (!funnel) {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    
    // Check user owns the funnel
    if (funnel.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    await funnel.remove();
    res.json({ msg: 'Funnel removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   POST api/funnels/:id/publish
// @desc    Publish a funnel
// @access  Private
router.post('/:id/publish', auth, async (req, res) => {
  try {
    let funnel = await Funnel.findById(req.params.id);
    
    // Check if funnel exists
    if (!funnel) {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    
    // Check user owns the funnel
    if (funnel.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    const { versionComment, publishImmediately } = req.body;
    
    // Create a new version
    const newVersionNumber = funnel.publishedVersion + 1;
    
    const newVersion = new FunnelVersion({
      funnel: funnel._id,
      versionNumber: newVersionNumber,
      name: funnel.name,
      description: funnel.description,
      flowData: funnel.flowData,
      steps: funnel.steps,
      createdBy: req.user.id,
      comment: versionComment || `Version ${newVersionNumber}`
    });
    
    await newVersion.save();
    
    // Update funnel if publishing immediately
    if (publishImmediately) {
      funnel.status = 'published';
      funnel.publishedVersion = newVersionNumber;
      funnel.publishedAt = Date.now();
      funnel.updatedAt = Date.now();
      
      await funnel.save();
    }
    
    res.json(funnel);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   GET api/funnels/:id/versions
// @desc    Get all versions of a funnel
// @access  Private
router.get('/:id/versions', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id);
    
    // Check if funnel exists
    if (!funnel) {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    
    // Check user owns the funnel
    if (funnel.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    const versions = await FunnelVersion.find({ funnel: req.params.id })
      .sort({ versionNumber: -1 });
    
    res.json(versions);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   GET api/funnels/:id/versions/:versionNumber
// @desc    Get a specific version of a funnel
// @access  Private
router.get('/:id/versions/:versionNumber', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id);
    
    // Check if funnel exists
    if (!funnel) {
      return res.status(404).json({ msg: 'Funnel not found' });
    }
    
    // Check user owns the funnel
    if (funnel.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    const version = await FunnelVersion.findOne({
      funnel: req.params.id,
      versionNumber: req.params.versionNumber
    });
    
    if (!version) {
      return res.status(404).json({ msg: 'Version not found' });
    }
    
    res.json(version);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Funnel or version not found' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;
