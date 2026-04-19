import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiUser, FiLogOut, FiHeart, FiMapPin, FiGrid, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const TOOLS = [
  { icon: '🧳', label: 'Checklist',   to: '/checklist'  },
  { icon: '💰', label: 'Calculator',  to: '/calculator' },
  { icon: '🌤️', label: 'Weather',     to: '/weather'    },
  { icon: '🎁', label: 'Gift Cards',  to: '/gift-cards' },
  { icon: '⚖️', label: 'Compare',     to: '/compare'    },
];

export default function Navbar() {
  const navigate    = useNavigate();
  const location    = useLocation();
  const { user, logout } = useAuth();

  const [scrolled,      setScrolled]      = useState(false);
  const [showTools,     setShowTools]     = useState(false);
  const [showProfile,   setShowProfile]   = useState(false);
  const [mobileOpen,    setMobileOpen]    = useState(false);

  const toolsRef   = useRef(null);
  const profileRef = useRef(null);

  const isHome = location.pathname === '/';

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (toolsRef.current   && !toolsRef.current.contains(e.target))   setShowTools(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);


  
  // Close dropdowns on route change
  useEffect(() => {
    setShowTools(false);
    setShowProfile(false);
    setMobileOpen(false);
  }, [location.pathname]);

  // ── Navbar background logic ───────────────────────────────
  // Home: transparent until scrolled, then dark glass
  // Other pages: always solid cream bg
  const navBg = isHome
    ? scrolled
      ? 'rgba(20,15,10,0)'
      : 'transparent'
    : 'rgba(245,240,232,0.97)';

  const navBorder = isHome
    ? scrolled ? 'rgba(255,255,255,0.1)' : 'transparent'
    : '1px solid #E8DDD0';

  const navBlur = (isHome && scrolled) || !isHome ? 'blur(20px)' : 'none';

  const logoColor    = isHome ? '#FFFFFF' : '#2C2C2C';
  const linkColor    = isHome ? 'rgba(255,255,255,0.8)'  : '#5C5040';
  const linkHover    = isHome ? '#FFFFFF' : '#2C2C2C';
  const iconBg       = isHome ? 'rgba(255,255,255,0.12)' : '#F0EBE0';
  const iconColor    = isHome ? '#FFFFFF' : '#5C5040';

  const navLink = (label, to) => (
    <motion.button
      whileHover={{ color: linkHover }}
      onClick={() => navigate(to)}
      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: '500', color: location.pathname === to ? (isHome ? '#C9A96E' : '#2C2C2C') : linkColor, fontFamily: 'DM Sans, sans-serif', padding: '6px 2px', transition: 'color 0.2s', letterSpacing: '0.2px' }}
    >
      {label}
    </motion.button>
  );

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: navBg,
        backdropFilter: navBlur,
        WebkitBackdropFilter: navBlur,
        borderBottom: navBorder,
        transition: 'background 0.35s ease, border 0.35s ease, backdrop-filter 0.35s ease',
        height: '64px',
        display: 'flex', alignItems: 'center',
      }}>
        <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>

          {/* Logo */}
          <motion.div whileHover={{ opacity: 0.85 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/')}
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <span style={{ fontSize: '1.5rem', fontFamily: 'Syne, serif', fontWeight: '700', color: logoColor, letterSpacing: '-0.5px', transition: 'color 0.35s' }}>
              Odyssey
            </span>
          </motion.div>

<div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flex: 1, justifyContent: 'center', marginLeft: '30px', marginRight: '-10px' }}>
  {navLink('Explore', '/explore')}

  {/* Only show these for travelers */}
  {(!user || user.role === 'traveler') && (
    <>
      {navLink('My Trips', '/trips')}
      {navLink('Wishlist', '/wishlist')}
    </>
  )}

  {/* Tools — only for travelers and guests */}
  {(!user || user.role === 'traveler') && (
    <div ref={toolsRef} style={{ position: 'relative' }}>
      <motion.button
        whileHover={{ color: linkHover }}
        onClick={() => { setShowTools(p => !p); setShowProfile(false); }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: '500', color: showTools ? (isHome ? '#C9A96E' : '#2C2C2C') : linkColor, fontFamily: 'DM Sans, sans-serif', padding: '6px 2px', display: 'flex', alignItems: 'center', gap: '4px', transition: 'color 0.2s' }}
      >
        Tools <FiChevronDown size={14} style={{ transition: 'transform 0.2s', transform: showTools ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </motion.button>
    </div>
  )}
</div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {user ? (
              <>
               

                {/* Profile dropdown */}
                <div ref={profileRef} style={{ position: 'relative' }}>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => { setShowProfile(p => !p); setShowTools(false); }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: iconBg, border: `1px solid ${isHome ? 'rgba(255,255,255,0.15)' : '#E8DDD0'}`, borderRadius: '100px', padding: '6px 14px 6px 6px', cursor: 'pointer', transition: 'all 0.35s' }}>
                    <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '11px', fontWeight: '700' }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontSize: '13px', color: iconColor, fontFamily: 'DM Sans, sans-serif', fontWeight: '500', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.35s' }}>
                      {user.name?.split(' ')[0]}
                    </span>
                  </motion.button>

                 <AnimatePresence>
                    {showProfile && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        style={{
                          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                          background: 'rgba(15,12,8,0.92)',
                          backdropFilter: 'blur(24px)',
                          WebkitBackdropFilter: 'blur(24px)',
                          border: '1px solid rgba(255,255,255,0.13)',
                          borderRadius: '18px', padding: '8px',
                          minWidth: '210px',
                          boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
                          zIndex: 200,
                        }}
                      >
                        <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '6px' }}>
                          <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>{user.name}</p>
                          <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{user.email}</p>
                        </div>
                     

                  
                        {[
                          { icon: <FiUser size={14} />, label: 'Profile', to: '/profile' },
                          { icon: <FiGrid size={14} />, label: 'Explore', to: '/explore' },
                          // Only for travelers:
                          ...(user.role === 'traveler' ? [
                            { icon: <FiMapPin size={14} />, label: 'My Trips', to: '/trips' },
                            { icon: <FiHeart size={14} />, label: 'Wishlist', to: '/wishlist' },
                          ] : []),
                          // Role-specific dashboards:
                          ...(user.role === 'host' ? [{ label: '🏡 Host Dashboard', to: '/host' }] : []),
                          ...(user.role === 'admin' ? [{ label: '🔐 Admin Panel', to: '/admin' }] : []),


                        ].map((item, i) => (
                          <motion.button key={i}
                            whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { navigate(item.to); setShowProfile(false); }}
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '10px', color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', textAlign: 'left', transition: 'background 0.15s' }}>
                            {item.icon} {item.label}
                          </motion.button>
                        ))}
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '6px', paddingTop: '6px' }}>
                          <motion.button
                            whileHover={{ background: 'rgba(170,80,80,0.15)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { logout(); navigate('/'); setShowProfile(false); }}
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '10px', color: '#D09090', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', textAlign: 'left', transition: 'background 0.15s' }}>
                            <FiLogOut size={14} /> Sign Out
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={() => navigate('/login')}
                  style={{ padding: '8px 18px', background: 'none',cursor: 'pointer', fontSize: '14px', color: iconColor, fontFamily: 'DM Sans, sans-serif', transition: 'all 0.35s' }}>
                  Login
                </motion.button>
                <motion.button whileHover={{ scale: 1.04, background: '#C9A96E' }} whileTap={{ scale: 0.96 }}
                  onClick={() => navigate('/register')}
                  style={{ padding: '8px 18px', background: isHome ? 'rgba(255,255,255,0.15)' : '#2C2C2C', border: `1px solid ${isHome ? 'rgba(255,255,255,0.25)' : 'transparent'}`, borderRadius: '100px', cursor: 'pointer', fontSize: '13px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', backdropFilter: 'blur(8px)', transition: 'all 0.2s' }}>
                  Sign Up
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── TOOLS DROPDOWN — centered modal style ─────────────── */}
      <AnimatePresence>
        {showTools && (
          <>
            {/* Blurred backdrop */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowTools(false)}
              style={{ position: 'fixed', inset: 0, zIndex: 98, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
            />
            {/* Centered popup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: -8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              style={{
                position: 'fixed',
                top: '80px', left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 99,
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.8)',
                borderRadius: '24px',
                padding: '28px',
                width: '100%',
                maxWidth: '600px',
                boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
                backdropFilter: 'blur(8px)'
                       
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ margin: 0, fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.3rem', color: 'white' }}>Trip Planning Tools</h3>
                </div>
                <motion.button whileHover={{ scale: 1.1, background: '#F0EBE0' }} whileTap={{ scale: 0.9 }}
                  onClick={() => setShowTools(false)}
                  style={{ background: '#F5F0E8', border: 'none', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8B7355', transition: 'background 0.2s' }}>
                  <FiX size={16} />
                </motion.button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {TOOLS.map((tool, i) => (
                  <motion.div key={i}
                    whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', background: '#F5F0E8' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { navigate(tool.to); setShowTools(false); }}
                    style={{ background: '#FDFAF5', border: '1px solid #F0EBE0', borderRadius: '14px', padding: '16px 12px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
                    <div style={{ fontSize: '1.6rem', marginBottom: '7px' }}>{tool.icon}</div>
                    <p style={{ margin: 0, fontSize: '12px', fontWeight: '600', color: '#2C2C2C', fontFamily: 'DM Sans, sans-serif' }}>{tool.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}