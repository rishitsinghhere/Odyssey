import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';



export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

const handleSubmit = async () => {
  if (!email || !password) return toast.error('Please fill in all fields');
  setLoading(true);
  try {
    const loggedInUser = await login(email, password);
    toast.success('Welcome back!');
    // ── Redirect based on role ──
    if (loggedInUser?.role === 'admin') {
      navigate('/admin');
    } else if (loggedInUser?.role === 'host') {
      navigate('/host');
    } else {
      navigate('/');
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Invalid credentials');
  } finally {
    setLoading(false);
  }
};

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', fontFamily: 'DM Sans, sans-serif' }}>

      {/* LEFT — unchanged */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: 'easeOut' }}
          src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1400&q=90" alt="travel"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 50%, rgba(201,169,110,0.2) 100%)' }} />
      </div>

      {/* RIGHT — Glass form */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '4rem 3rem', overflow: 'hidden', background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}>

          <div style={{ marginBottom: '3rem', marginTop: '2rem' }}>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>
              Welcome Back
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
              style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.8rem', color: '#FFFFFF', lineHeight: '1.1', marginBottom: '12px' }}>
              Sign in to your<em style={{ fontStyle: 'italic', color: '#E8D5B0' }}> journey</em>
            </motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
              style={{ color: 'rgba(255,255,255,0.55)', fontSize: '15px' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#C9A96E', textDecoration: 'none', fontWeight: '600' }}>Sign up</Link>
            </motion.p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '2rem' }}>
            {/* Email */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Email</label>
              <div style={{ position: 'relative', border: `1.5px solid ${focusedField === 'email' ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', transition: 'all 0.2s', boxShadow: focusedField === 'email' ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none' }}>
                <FiMail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focusedField === 'email' ? '#C9A96E' : 'rgba(255,255,255,0.3)', fontSize: '16px', transition: 'color 0.2s' }} />
                <input type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)} onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  style={{ width: '100%', padding: '16px 16px 16px 48px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
              </div>
            </motion.div>

            {/* Password */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Password</label>
              <div style={{ position: 'relative', border: `1.5px solid ${focusedField === 'password' ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', transition: 'all 0.2s', boxShadow: focusedField === 'password' ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none' }}>
                <FiLock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focusedField === 'password' ? '#C9A96E' : 'rgba(255,255,255,0.3)', fontSize: '16px', transition: 'color 0.2s' }} />
                <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)} onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  style={{ width: '100%', padding: '16px 48px 16px 48px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
                <button onClick={() => setShowPassword(p => !p)}
                  style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', padding: 0 }}>
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <motion.button whileHover={{ scale: 1.02, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.98 }}
              onClick={handleSubmit} disabled={loading}
              style={{ width: '100%', padding: '18px', background: loading ? 'rgba(255,255,255,0.08)' : 'rgba(201,169,110,0.9)', color: loading ? 'rgba(255,255,255,0.4)' : '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: 'all 0.25s' }}>
              {loading ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#FFFFFF', borderRadius: '50%' }} /> Signing in...</>
              ) : <>Sign In <FiArrowRight size={16} /></>}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}