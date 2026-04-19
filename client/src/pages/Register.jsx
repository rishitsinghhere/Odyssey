import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState(0); // 0 = role, 1 = form
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

const handleSubmit = async () => {
  if (!name || !email || !password) return toast.error('Please fill in all fields');
  if (password.length < 6) return toast.error('Password must be at least 6 characters');
  setLoading(true);
  try {
    const registeredUser = await register(name, email, password, role);
    toast.success(`Welcome to Odyssey, ${name.split(' ')[0]}! `);
    // ── Redirect based on role ──
    if (registeredUser?.role === 'admin') {
      navigate('/admin');
    } else if (registeredUser?.role === 'host') {
      navigate('/host');
    } else {
      navigate('/');
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Registration failed');
  } finally {
    setLoading(false);
  }
};

  const roles = [
    {
      id: 'traveler',
      emoji: '✈️',
      title: 'Traveler',
      desc: 'Discover stays, experiences & plan your perfect trip',
      perks: ['Book stays & experiences', 'Trip dashboard', 'Wishlists'],
    },
    {
      id: 'host',
      emoji: '🏡',
      title: 'Host',
      desc: 'List your property or offer experiences to travelers',
      perks: ['List your property', 'Manage Bookings'],
    },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', fontFamily: 'DM Sans, sans-serif' }}>

      {/* ── LEFT — unchanged image panel ── */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: 'easeOut' }}
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1400&q=90" alt="travel"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.3) 60%, rgba(201,169,110,0.15) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '3rem' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8 }}>
            <div style={{ width: '48px', height: '2px', background: '#C9A96E', marginTop: '10rem', marginBottom: '1.5rem' }} />
            <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2rem', color: '#FFFFFF', lineHeight: '1.3', marginBottom: '6rem' }}>
              Your journey<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>starts here.</em>
            </h2>
 
          
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.6 }}
              style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '20px', padding: '20px 24px', maxWidth: '450px', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
                {[...Array(5)].map((_, i) => <span key={i} style={{ color: '#C9A96E', fontSize: '14px' }}>★</span>)}
              </div>
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '14px', lineHeight: '1.7', fontStyle: 'italic', marginBottom: '16px' }}>
                "Odyssey completely changed how I plan trips. Everything in one place — stays, activities, even the cost split with friends!"
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>P</div>
                <div>
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#FFFFFF' }}>Priya Sharma</p>
                  <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Traveled to 12 countries</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ── RIGHT — Glass Form Panel ── */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '4rem 3rem', overflow: 'hidden', background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Step dots */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ position: 'absolute', top: '2rem', right: '2rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
          {[0, 1].map(i => (
            <div key={i} style={{ width: i === step ? '28px' : '8px', height: '8px', borderRadius: '100px', background: i <= step ? '#C9A96E' : 'rgba(255,255,255,0.2)', transition: 'all 0.3s ease' }} />
          ))}
        </motion.div>

        <div style={{ width: '100%', maxWidth: '460px', position: 'relative', zIndex: 1 }}>
          <AnimatePresence mode="wait">

            {/* STEP 0 — Role Selection */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }}>
                <div style={{ marginBottom: '1rem' }}>
                  <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '10px', marginTop: '32px' }}>Get Started</p>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.8rem', color: '#FFFFFF', lineHeight: '1.1', marginBottom: '12px' }}>
                    I want to <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>explore as a...</em>
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '15px' }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: '#C9A96E', textDecoration: 'none', fontWeight: '600' }}>Sign in</Link>
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {roles.map((r, i) => (
                    <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
                      whileHover={{ y: -3, boxShadow: '0 16px 40px rgba(0,0,0,0.4)' }}
                      onClick={() => { setRole(r.id); setStep(1); }}
                      style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: `1.5px solid ${role === r.id ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)'}`, borderRadius: '20px', padding: '24px', cursor: 'pointer', transition: 'all 0.25s' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                        <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>
                          {r.emoji}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <h3 style={{ fontFamily: 'Syne, serif', fontSize: '1.2rem', color: '#FFFFFF', fontWeight: '500' }}>{r.title}</h3>
                            <FiArrowRight style={{ color: '#C9A96E', fontSize: '18px' }} />
                          </div>
                          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', marginBottom: '12px', lineHeight: '1.5' }}>{r.desc}</p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {r.perks.map((perk, j) => (
                              <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'rgba(106,154,106,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <FiCheck style={{ color: '#8BCF8B', fontSize: '9px' }} />
                                </div>
                                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{perk}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 1 — Form */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }}>
                <div style={{ marginBottom: '2.5rem' }}>
                  <motion.button whileHover={{ x: -4 }} onClick={() => setStep(0)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4rem', marginBottom: '1.5rem', padding: 0 }}>
                    ← Back
                  </motion.button>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.5rem', color: '#FFFFFF', lineHeight: '1', marginBottom: '0px' }}>
                    Create your<em style={{ fontStyle: 'italic', color: '#E8D5B0' }}> account</em>
                  </h2>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', padding: '6px 16px', borderRadius: '100px', fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginBottom: '1rem', marginTop: '-2rem' }}>
                  <span>{role === 'host' ? '🏡' : '✈️'}</span>
                  <span style={{ fontWeight: '500', color: '#FFFFFF' }}>{role === 'host' ? 'Host' : 'Traveler'}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '2rem' }}>
                  {[
                    { key: 'name', label: 'Full Name', placeholder: 'Rishit Singh', type: 'text', icon: <FiUser size={16} />, value: name, setter: setName },
                    { key: 'email', label: 'Email', placeholder: 'you@email.com', type: 'email', icon: <FiMail size={16} />, value: email, setter: setEmail },
                  ].map((field, i) => (
                    <motion.div key={field.key} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }}>
                      <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                      <div style={{ position: 'relative', border: `1.5px solid ${focusedField === field.key ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', transition: 'all 0.2s', boxShadow: focusedField === field.key ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none' }}>
                        <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focusedField === field.key ? '#C9A96E' : 'rgba(255,255,255,0.3)', transition: 'color 0.2s' }}>{field.icon}</div>
                        <input type={field.type} placeholder={field.placeholder} value={field.value} onChange={e => field.setter(e.target.value)}
                          onFocus={() => setFocusedField(field.key)} onBlur={() => setFocusedField(null)}
                          style={{ width: '100%', padding: '16px 16px 16px 48px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
                      </div>
                    </motion.div>
                  ))}

                  {/* Password */}
                  <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Password</label>
                    <div style={{ position: 'relative', border: `1.5px solid ${focusedField === 'password' ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', transition: 'all 0.2s', boxShadow: focusedField === 'password' ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none' }}>
                      <FiLock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focusedField === 'password' ? '#C9A96E' : 'rgba(255,255,255,0.3)', fontSize: '16px', transition: 'color 0.2s' }} />
                      <input type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)}
                        onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)} onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                        style={{ width: '100%', padding: '16px 48px 16px 48px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
                      <button onClick={() => setShowPassword(p => !p)}
                        style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', padding: 0 }}>
                        {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                    {password.length > 0 && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '8px' }}>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                          {[1, 2, 3, 4].map(level => (
                            <div key={level} style={{ flex: 1, height: '4px', borderRadius: '2px', background: password.length >= level * 2 ? level <= 1 ? '#AA6A6A' : level <= 2 ? '#C9A96E' : level <= 3 ? '#8BAF8B' : '#4A8A4A' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
                          ))}
                        </div>
                        <p style={{ fontSize: '11px', color: password.length < 4 ? '#D09090' : password.length < 6 ? '#C9A96E' : '#8BCF8B' }}>
                          {password.length < 4 ? 'Weak' : password.length < 6 ? 'Fair' : password.length < 8 ? 'Good' : 'Strong'} password
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                </div>

                <motion.button initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                  whileHover={{ scale: 1.02, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit} disabled={loading}
                  style={{ width: '100%', padding: '18px', background: loading ? 'rgba(255,255,255,0.1)' : 'rgba(201,169,110,0.9)', color: loading ? 'rgba(255,255,255,0.5)' : '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: 'all 0.25s', marginBottom: '1rem' }}>
                  {loading ? (
                    <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#FFFFFF', borderRadius: '50%' }} /> Creating account...</>
                  ) : <>Create Account <FiArrowRight size={16} /></>}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}