import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './Login';
import Register from './Register';
import './App.css';

function App() {
  const [jobs, setJobs] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [showLogin, setShowLogin] = useState(true);
  const [formData, setFormData] = useState({ title: '', company: '', location: '', description: '' });

  useEffect(() => { if(token) fetchJobs(); }, [token]);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/jobs');
      setJobs(res.data);
    } catch (err) { console.error(err); }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/jobs', formData, { headers: { 'x-auth-token': token } });
      fetchJobs();
      setFormData({ title: '', company: '', location: '', description: '' });
    } catch (err) { alert('Session expired.'); logout(); }
  };

  const logout = () => { localStorage.removeItem('token'); setToken(null); };

  // --- LOGIN / REGISTER PAGE ---
  if (!token) {
    return (
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '10px' }}>🚀 JobLink</h1>
        <p style={{ color: '#94a3b8', marginBottom: '40px' }}>The #1 Board for Tech Careers</p>
        
        <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
          {showLogin ? <Login /> : <Register />}
        </div>
        
        <p style={{ marginTop: '20px', color: '#94a3b8' }}>
          {showLogin ? "Don't have an account?" : "Already have an account?"}
          <button className="btn-link" style={{ marginLeft: '8px' }} onClick={() => setShowLogin(!showLogin)}>
            {showLogin ? "Sign Up" : "Log In"}
          </button>
        </p>
      </div>
    );
  }

  // --- MAIN DASHBOARD ---
  return (
    <div className="container">
      {/* HEADER */}
      <div className="navbar">
        <h1>🚀 JobLink Board</h1>
        <button className="btn-danger" onClick={logout}>Sign Out</button>
      </div>

      {/* CREATE JOB FORM */}
      <div className="card">
        <h3>✨ Post a New Opportunity</h3>
        <form onSubmit={onSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label>Job Title</label>
              <input placeholder="e.g. Senior React Developer" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
            </div>
            <div>
              <label>Company</label>
              <input placeholder="e.g. TechCorp Inc." value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} required />
            </div>
          </div>
          
          <label>Location</label>
          <input placeholder="e.g. Remote (Worldwide)" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
          
          <label>Job Description</label>
          <textarea rows="4" placeholder="Describe the role, requirements, and perks..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
          
          <button type="submit" className="btn-primary">🚀 Publish Job</button>
        </form>
      </div>

      {/* JOB FEED */}
      <h3 style={{ marginBottom: '20px', color: '#fff' }}>Latest Openings</h3>
      <div>
        {jobs.map(job => (
          <div key={job._id} className="card job-item">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <h2 style={{ color: 'white', marginBottom: '5px' }}>{job.title}</h2>
              <span className="pill">Active</span>
            </div>
            
            <div className="job-meta">
              <span>🏢 {job.company}</span>
              <span>•</span>
              <span>📍 {job.location}</span>
            </div>
            
            <p style={{ lineHeight: '1.6', color: '#cbd5e1' }}>{job.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;