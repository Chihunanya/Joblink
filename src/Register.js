import React, { useState } from 'react';
import axios from 'axios';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      localStorage.setItem('token', res.data.token);
      window.location.reload();
    } catch (err) { alert('Registration Failed'); }
  };

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Create Account</h2>
      <form onSubmit={onSubmit}>
        <label>Full Name</label>
        <input type="text" placeholder="John Doe" onChange={e => setFormData({...formData, name: e.target.value})} required />

        <label>Email Address</label>
        <input type="email" placeholder="you@example.com" onChange={e => setFormData({...formData, email: e.target.value})} required />
        
        <label>Password</label>
        <input type="password" placeholder="••••••••" onChange={e => setFormData({...formData, password: e.target.value})} required />
        
        <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>Create Account</button>
      </form>
    </div>
  );
}
export default Register;