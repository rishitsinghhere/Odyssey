import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiInstagram, FiTwitter, FiYoutube } from 'react-icons/fi';

const FOOTER_LINKS = [
  {
    title: 'Discover',
    links: [
      { label: 'Explore Stays', to: '/explore' },
    ],
  },
  {
    title: 'Plan Your Trip',
    links: [
      { label: 'My Trips Dashboard', to: '/trips' },
      { label: 'Cost Calculator', to: '/calculator' },
      { label: 'Checklist Generator', to: '/checklist' },
      { label: 'Weather Guide', to: '/weather' },
      { label: 'Compare Listings', to: '/compare' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'My Profile', to: '/profile' },
      { label: 'My Wishlist', to: '/wishlist' },
      { label: 'Gift Cards', to: '/gift-cards' },
      { label: 'Login', to: '/login' },
      { label: 'Sign Up', to: '/register' },
    ],
  },
  {
    title: 'Hosting',
    links: [
      { label: 'Become a Host', to: '/register' }
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'How It Works', to: '/how-it-works' },
    ],
  },
];

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer style={{ background: '#1A1A1A', fontFamily: 'DM Sans, sans-serif', color: 'rgba(255,255,255,0.45)' }}>

     

      {/* ── MAIN LINKS GRID ── */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '4rem 4rem 3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr repeat(5, 1fr)', gap: '3rem', marginBottom: '3rem' }}>

          {/* Brand column */}
          <div>
            <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '700', fontSize: '1.8rem', color: '#F5F0E8', marginBottom: '12px', letterSpacing: '-0.5px' }}>
              Odyssey
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.9', maxWidth: '220px', marginBottom: '24px', color: 'rgba(255,255,255,0.4)' }}>
              Stays, experiences, services and itinerary tools — your entire journey, one platform.
            </p>
     
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map(col => (
            <div key={col.title}>
              <h4 style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', marginBottom: '20px', fontWeight: '600' }}>
                {col.title}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {col.links.map(link => (
                  <li key={link.label}>
                    <motion.span
                      whileHover={{ color: '#C9A96E', x: 3 }}
                      onClick={() => navigate(link.to)}
                      style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'inline-block', transition: 'color 0.2s' }}
                    >
                      {link.label}
                    </motion.span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── BOTTOM BAR ── */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ fontSize: '12px', marginLeft: 420 }}>
            © 2026 Odyssey. All rights reserved. Built by{' '}
            <span style={{ color: '#C9A96E', fontWeight: '600' }}>Rishit Singh</span>
        
          </p>
        </div>
      </div>
    </footer>
  );
}