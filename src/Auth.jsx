import { useState } from 'react';
import { supabase } from './lib/supabase';

export default function Auth({ onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          onAuthSuccess(data.session);
        } else {
          setMessage('Signup successful! Please check your email to confirm your account.');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        onAuthSuccess(data.session);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#0b1020',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      padding: '20px'
    }}>
      <form onSubmit={handleAuth} style={{
        width: '100%',
        maxWidth: '400px',
        padding: '32px',
        background: '#141c30',
        border: '1px solid #29344d',
        borderRadius: '18px'
      }}>
        <h1 style={{ textAlign: 'center' }}>Sanni AI Studio</h1>
        <h2 style={{ textAlign: 'center' }}>
          {isSignup ? 'Create Account' : 'Welcome Back'}
        </h2>

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          style={inputStyle}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password (minimum 6 characters)"
          minLength={6}
          required
          style={inputStyle}
        />

        {message && (
          <p style={{ color: '#c4b5fd', lineHeight: 1.5 }}>{message}</p>
        )}

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? 'Please wait...' : isSignup ? 'Sign Up' : 'Login'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '22px' }}>
          {isSignup ? 'Already have an account?' : "Don't have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage('');
            }}
            style={{
              background: 'none',
              border: 0,
              color: '#a78bfa',
              cursor: 'pointer',
              marginLeft: '6px'
            }}
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </form>
    </div>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  padding: '13px',
  margin: '10px 0 20px',
  background: '#0c1325',
  border: '1px solid #33405b',
  borderRadius: '9px',
  color: 'white',
  boxSizing: 'border-box'
};

const buttonStyle = {
  width: '100%',
  padding: '14px',
  background: '#7c3aed',
  color: 'white',
  border: 0,
  borderRadius: '9px',
  cursor: 'pointer',
  fontWeight: 'bold'
};
