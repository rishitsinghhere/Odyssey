import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiArrowRight } from 'react-icons/fi';

export default function LoginPrompt({ isOpen, onClose, message = 'Sign in to access this feature' }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 200,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '2rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={e => e.stopPropagation()}
            style={{
              position: 'relative',
              background: 'rgba(15,12,8,0.95)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(255,255,255,0.13)',
              borderRadius: '24px',
              padding: '2.5rem',
              maxWidth: '400px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
            }}
          >
            {/* ── Close button — */}
            <motion.button
              whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.12)' }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.18)',
                width: '34px', height: '34px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'rgba(255,255,255,0.7)',
                transition: 'all 0.2s',
                zIndex: 10,
              }}
            >
              <FiX size={16} />
            </motion.button>

            {/* Icon */}
            <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🔐</div>

            {/* Title */}
            <h3 style={{
              fontFamily: 'Syne, serif',
              fontWeight: '400',
              fontSize: '1.5rem',
              color: '#FFFFFF',
              marginBottom: '10px',
              marginTop: 0,
            }}>
              Sign in required
            </h3>

            {/* Message */}
            <p style={{
              color: 'rgba(255,255,255,0.55)',
              fontSize: '14px',
              lineHeight: '1.7',
              marginBottom: '24px',
            }}>
              {message}
            </p>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <motion.button
                whileHover={{ scale: 1.03, background: '#D4B480' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { navigate('/login'); onClose(); }}
                style={{
                  flex: 1, padding: '14px',
                  background: '#C9A96E', color: '#2C2C2C',
                  border: 'none', borderRadius: '12px',
                  fontSize: '14px', fontWeight: '700',
                  cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  transition: 'background 0.2s',
                }}
              >
                Sign In <FiArrowRight size={14} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, background: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { navigate('/register'); onClose(); }}
                style={{
                  flex: 1, padding: '14px',
                  background: 'transparent',
                  color: 'rgba(255,255,255,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontFamily: 'DM Sans, sans-serif',
                  transition: 'all 0.2s',
                }}
              >
                Sign Up
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
