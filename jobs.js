const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Job = require('../models/Job');

// @route   POST /api/jobs
// @desc    Create a new job
router.post('/', auth, async (req, res) => {
  console.log("📝 Attempting to post a job..."); // Debug log
  try {
    const newJob = new Job({
      title: req.body.title,
      company: req.body.company,
      location: req.body.location,
      description: req.body.description,
      salary: req.body.salary,
      postedBy: req.user.id
    });

    const job = await newJob.save();
    console.log("✅ Job saved!");
    res.json(job);
  } catch (err) {
    console.error("❌ Error saving job:", err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/jobs
// @desc    Get all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ date: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;