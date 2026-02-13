const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer'); // <--- IMPORT THIS
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// --- MODELS ---
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

const JobSchema = new mongoose.Schema({
  title: String, company: String, location: String, description: String,
  date: { type: Date, default: Date.now }
});
const Job = mongoose.model('Job', JobSchema);

// --- 📧 EMAIL SETUP ( The "Postman" ) ---
// We create a reusable transporter object using the default SMTP transport
let transporter;

async function createTestAccount() {
  let testAccount = await nodemailer.createTestAccount();
  
  transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, 
    auth: {
      user: testAccount.user, 
      pass: testAccount.pass, 
    },
  });
  console.log("✅ Email System Ready (Ethereal Mode)");
}
createTestAccount();


// --- ROUTES ---

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ user: { id: user.id } }, 'mysecretkey123', { expiresIn: 360000 });
    res.json({ token });
  } catch (err) { res.status(500).send('Server Error'); }
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const token = jwt.sign({ user: { id: user.id } }, 'mysecretkey123', { expiresIn: 360000 });
    res.json({ token });
  } catch (err) { res.status(500).send('Server Error'); }
});

// GET JOBS
app.get('/api/jobs', async (req, res) => {
  const jobs = await Job.find().sort({ date: -1 });
  res.json(jobs);
});

// 🚀 POST JOB & SEND EMAIL
app.post('/api/jobs', async (req, res) => {
  try {
    const newJob = new Job(req.body);
    await newJob.save();

    // --- SEND EMAIL NOTIFICATION ---
    // In a real app, you would loop through all users. 
    // Here, we send to a "test list" to verify it works.
    let info = await transporter.sendMail({
      from: '"JobLink Bot 🤖" <bot@joblink.com>', 
      to: "jobseekers@example.com", // List of receivers
      subject: `🔥 New Job Alert: ${newJob.title}`, 
      html: `
        <h1>New Opportunity at ${newJob.company}!</h1>
        <p>A new job just dropped in <b>${newJob.location}</b>.</p>
        <h3>${newJob.title}</h3>
        <p>${newJob.description}</p>
        <br/>
        <a href="http://localhost:3000">Apply Now on JobLink</a>
      `, 
    });

    console.log("📨 Message sent: %s", info.messageId);
    console.log("👀 Preview URL: %s", nodemailer.getTestMessageUrl(info));
    // -------------------------------

    res.json(newJob);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// --- START ---
mongoose.connect('mongodb://localhost:27017/joblinkDB')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log(err));

app.listen(5000, () => console.log('🚀 Server running on 5000'));