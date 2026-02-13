import React, { useState } from 'react';
import axios from 'axios';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', formData);
      localStorage.setItem('token', res.data.token);
      window.location.reload();
    } catch (err) { alert('Invalid Credentials'); }
  };

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Welcome Back</h2>
      <form onSubmit={onSubmit}>
        <label>Email Address</label>
        <input type="email" placeholder="you@example.com" onChange={e => setFormData({...formData, email: e.target.value})} required />
        
        <label>Password</label>
        <input type="password" placeholder="••••••••" onChange={e => setFormData({...formData, password: e.target.value})} required />
        
        <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>Login to Dashboard</button>
      </form>
    </div>
  );
}
export default Login;