import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff,
  FiCamera, FiLogOut, FiCheck, FiEdit2, FiSave, FiGlobe
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AVATAR_COLORS = [
  'linear-gradient(135deg, #C9A96E, #8B7355)',
  'linear-gradient(135deg, #8BAF8B, #4A8A4A)',
  'linear-gradient(135deg, #9B8BAF, #6A5A8A)',
  'linear-gradient(135deg, #AF8B8B, #8A4A4A)',
  'linear-gradient(135deg, #8BAFAF, #4A8A8A)',
];

const AVATAR_COLOR_KEY = 'odyssey_avatar_color';

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  // Load avatar color from localStorage (persists across sessions)
  const [avatarColor,    setAvatarColorState] = useState(() => {
    const saved = localStorage.getItem(AVATAR_COLOR_KEY);
    return saved ? parseInt(saved) : 0;
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile,  setSavingProfile]  = useState(false);
  const [focusedField,   setFocusedField]   = useState(null);

  // Profile fields — initialised from user in auth context
  const [name,     setName]     = useState(user?.name     || '');
  const [email,    setEmail]    = useState(user?.email    || '');
  const [phone,    setPhone]    = useState(user?.phone    || '');
  const [bio,      setBio]      = useState(user?.bio      || '');
  const [location, setLocation] = useState(user?.location || '');

  // Keep fields in sync if user object changes (e.g. after re-login)
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setBio(user.bio || '');
      setLocation(user.location || '');
    }
  }, [user]);

  const setAvatarColor = (idx) => {
    setAvatarColorState(idx);
    localStorage.setItem(AVATAR_COLOR_KEY, String(idx));
  };

  const handleSaveProfile = async () => {
    if (!name.trim())  return toast.error('Name is required');
    if (!email.trim()) return toast.error('Email is required');
    if (!/\S+@\S+\.\S+/.test(email)) return toast.error('Enter a valid email');

    setSavingProfile(true);
    try {
      const payload = { name: name.trim(), email: email.trim(), phone, bio, location };
      const res = await authAPI.updateProfile(payload);
      const updated = res.data?.user || res.data;
      // Update auth context so navbar + everywhere else reflects new data
      if (updateUser) updateUser(updated);
      toast.success('Profile updated! ✅');
      setEditingProfile(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const fieldStyle = (field) => ({
    width: '100%',
    padding: '14px 16px 14px 44px',
    border: 'none', outline: 'none',
    background: 'transparent',
    fontSize: '15px', color: '#FFFFFF',
    fontFamily: 'DM Sans, sans-serif',
    borderRadius: '14px',
    boxSizing: 'border-box',
    cursor: editingProfile ? 'text' : 'default',
  });

  const wrapStyle = (field) => ({
    position: 'relative',
    border: `1.5px solid ${focusedField === field ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`,
    borderRadius: '14px',
    background: editingProfile ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
    transition: 'all 0.2s',
    boxShadow: focusedField === field ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none',
  });

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* HEADER */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '3rem 2rem 2.5rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '8px' }}>Account</p>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.5rem', color: '#FFFFFF', margin: 0 }}>Profile & Settings</h1>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '2rem', alignItems: 'start' }}>

          {/* SIDEBAR */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            {/* Avatar card */}
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '28px', textAlign: 'center', marginBottom: '12px' }}>
              <div style={{ position: 'relative', display: 'inline-block', marginBottom: '16px' }}>
                <motion.div whileHover={{ scale: 1.05 }}
                  style={{ width: '88px', height: '88px', borderRadius: '50%', background: AVATAR_COLORS[avatarColor], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, serif', margin: '0 auto', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
                  {initials}
                </motion.div>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => setAvatarColor((avatarColor + 1) % AVATAR_COLORS.length)}
                  style={{ position: 'absolute', bottom: 0, right: 0, width: '28px', height: '28px', borderRadius: '50%', background: '#C9A96E', border: '2px solid rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <FiCamera size={12} color="#2C2C2C" />
                </motion.button>
              </div>
              <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '4px' }}>{name || 'Your Name'}</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>{email}</p>
              <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', color: '#C9A96E', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.25)', padding: '3px 12px', borderRadius: '100px' }}>
                {user?.role || 'Traveler'}
              </span>

              {/* Color picker */}
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginTop: '16px' }}>
                {AVATAR_COLORS.map((color, i) => (
                  <motion.button key={i} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
                    onClick={() => setAvatarColor(i)}
                    style={{ width: '22px', height: '22px', borderRadius: '50%', background: color, border: i === avatarColor ? '2.5px solid #FFFFFF' : '2px solid transparent', cursor: 'pointer', transition: 'border 0.2s', position: 'relative' }}>
                    {i === avatarColor && (
                      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FiCheck size={10} color="#FFFFFF" />
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '8px' }}>Click to change avatar colour</p>
            </div>

            {/* Nav */}
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '8px' }}>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '8px' }}>
                <motion.button whileHover={{ x: 4, color: '#D09090' }} whileTap={{ scale: 0.98 }} onClick={handleLogout}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '14px', border: 'none', cursor: 'pointer', background: 'transparent', color: 'rgba(255,255,255,0.4)', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                  <FiLogOut size={16} /> Log Out
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* RIGHT PANEL */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.5rem', color: '#FFFFFF', margin: 0 }}>Personal Information</h2>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginTop: '4px' }}>
                    {editingProfile ? 'Make your changes and hit Save' : 'Click Edit Profile to update your details'}
                  </p>
                </div>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={() => editingProfile ? handleSaveProfile() : setEditingProfile(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', background: editingProfile ? '#C9A96E' : 'rgba(255,255,255,0.1)', color: editingProfile ? '#2C2C2C' : '#FFFFFF', border: `1px solid ${editingProfile ? '#C9A96E' : 'rgba(255,255,255,0.2)'}`, padding: '10px 20px', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                  {savingProfile
                    ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '14px', height: '14px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#2C2C2C', borderRadius: '50%' }} />
                    : editingProfile ? <FiSave size={14} /> : <FiEdit2 size={14} />}
                  {savingProfile ? 'Saving...' : editingProfile ? 'Save Changes' : 'Edit Profile'}
                </motion.button>
              </div>

              {/* Email update warning */}
              {editingProfile && (
                <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
                  ⚠️ If you change your email, use the new email to log in next time.
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {[
                  { key: 'name',     label: 'Full Name', icon: <FiUser size={15} />,  type: 'text',  value: name,     setter: setName,     placeholder: 'Your full name' },
                  { key: 'email',    label: 'Email',     icon: <FiMail size={15} />,  type: 'email', value: email,    setter: setEmail,    placeholder: 'your@email.com' },
                  { key: 'phone',    label: 'Phone',     icon: <FiPhone size={15} />, type: 'tel',   value: phone,    setter: setPhone,    placeholder: '+91 98765 43210' },
                  { key: 'location', label: 'Location',  icon: <FiGlobe size={15} />, type: 'text',  value: location, setter: setLocation, placeholder: 'Mumbai, India' },
                ].map(field => (
                  <div key={field.key}>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                    <div style={wrapStyle(field.key)}>
                      <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: focusedField === field.key ? '#C9A96E' : 'rgba(255,255,255,0.25)' }}>{field.icon}</div>
                      <input type={field.type} value={field.value}
                        onChange={e => field.setter(e.target.value)}
                        onFocus={() => { setFocusedField(field.key); }}
                        onBlur={() => setFocusedField(null)}
                        disabled={!editingProfile}
                        placeholder={field.placeholder}
                        style={fieldStyle(field.key)} />
                    </div>
                  </div>
                ))}

                {/* Bio — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Bio</label>
                  <div style={{ border: `1.5px solid ${focusedField === 'bio' ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: editingProfile ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)', transition: 'all 0.2s', boxShadow: focusedField === 'bio' ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none' }}>
                    <textarea value={bio} onChange={e => setBio(e.target.value)}
                      onFocus={() => setFocusedField('bio')} onBlur={() => setFocusedField(null)}
                      disabled={!editingProfile}
                      placeholder="Tell us about yourself and your travel style..." rows={3}
                      style={{ width: '100%', padding: '14px 16px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box', resize: 'none', cursor: editingProfile ? 'text' : 'default' }} />
                  </div>
                </div>
              </div>

              {/* Cancel button when editing */}
              {editingProfile && (
                <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    // Restore original values
                    setName(user?.name || '');
                    setEmail(user?.email || '');
                    setPhone(user?.phone || '');
                    setBio(user?.bio || '');
                    setLocation(user?.location || '');
                    setEditingProfile(false);
                  }}
                  style={{ marginTop: '16px', padding: '12px 24px', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                  Cancel
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
