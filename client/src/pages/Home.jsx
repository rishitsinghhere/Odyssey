import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { FiMapPin, FiArrowRight, FiStar, FiHeart, FiHome, FiCheck, FiDollarSign, FiShield } from 'react-icons/fi';
import { listingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoginPrompt from '../components/LoginPrompt';

function AnimatedSection({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}

const TYPE_MAP = { Stays: 'Stay', Experiences: 'Experience', Services: 'Service', Packages: 'Package' };

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [destination, setDestination] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [listings, setListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [wishlisted, setWishlisted] = useState([]);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef(null);

  const categories = ['All', 'Stays', 'Experiences', 'Services', 'Packages'];

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoadingListings(true);
        const res = await listingAPI.getAll();
        const all = res.data?.listings || res.data?.data || res.data || [];
        const featured = all
          .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.rating || 0) - (a.rating || 0))
          .slice(0, 6);
        setListings(featured);
      } catch (err) {
        setListings([]);
      } finally {
        setLoadingListings(false);
      }
    };
    fetchFeatured();
  }, []);

  // Load wishlisted state from localStorage
  useEffect(() => {
    if (!user) return;
    const saved = localStorage.getItem('odyssey_wishlists');
    if (!saved) return;
    try {
      const wls = JSON.parse(saved);
      const ids = wls.flatMap(w => w.items.map(i => i._id || i.id));
      setWishlisted(ids);
    } catch {}
  }, [user]);

  const filtered = activeCategory === 'All'
    ? listings
    : listings.filter(l => l.type === TYPE_MAP[activeCategory]);

  const toggleWishlist = (id, e) => {
    e.stopPropagation();
    if (!user) { setShowLoginPrompt(true); return; }
    setWishlisted(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSearch = () => {
    if (!destination.trim()) return;
    navigate(`/explore?city=${encodeURIComponent(destination.trim())}`);
  };

  return (
    <div style={{ backgroundColor: '#F5F0E8', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>

      {/* ── HERO with VIDEO ── */}
      <section style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        {/* Fallback bg shown instantly, video fades over it */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: 'url(https://images.pexels.com/photos/13862152/pexels-photo-13862152.png)',
          backgroundSize: 'cover', backgroundPosition: 'center',
        }} />
        <video
          ref={videoRef}
          autoPlay muted loop playsInline
          onCanPlay={() => setVideoLoaded(true)}
          style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
            objectFit: 'cover', zIndex: 1,
            opacity: videoLoaded ? 1 : 0,
            transition: 'opacity 0.8s ease',
          }}>
          <source src="https://www.pexels.com/download/video/12717007/" type="video/mp4" />
        </video>
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(to bottom, rgba(15,10,5,0.35) 0%, rgba(15,10,5,0.2) 30%, rgba(15,10,5,0.45) 65%, rgba(15,10,5,0.85) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)' }} />

        <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 2rem', textAlign: 'center', paddingTop: '250px', paddingBottom: '80px' }}>
        

          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            style={{ fontSize: 'clamp(3.2rem, 8vw, 7.5rem)', fontWeight: '400', color: '#FFFFFF', lineHeight: '1.05', marginBottom: '5rem', fontFamily: 'Syne, serif', textShadow: '0 4px 40px rgba(0,0,0,0.5)', letterSpacing: '-1px' }}
          >
            Your entire journey,<br />
            <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>one platform.</em>
          </motion.h1>
            
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            style={{ border: '1px solid rgba(255,255,255,0.35)', color: 'rgba(255,255,255,0.85)', padding: '7px 28px', borderRadius: '100px', fontSize: '11px', letterSpacing: '3.5px', textTransform: 'uppercase', marginBottom: '1.5rem', backdropFilter: 'blur(12px)', background: 'rgba(255,255,255,0.08)' }}
          >
            Stays · Experiences · Services · Packages
          </motion.div>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            style={{ background: 'rgba(255,255,255,0.97)', borderRadius: '100px', padding: '8px 8px 8px 24px', display: 'flex', alignItems: 'center', width: '100%', maxWidth: '560px', boxShadow: '0 24px 80px rgba(0,0,0,0.45)', marginBottom: '1.5rem' }}
          >
            <FiMapPin style={{ color: '#C9A96E', flexShrink: 0, fontSize: '16px' }} />
            <input
              type="text"
              placeholder="Where do you want to go?"
              value={destination}
              onChange={e => setDestination(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, padding: '12px 16px', fontSize: '15px', color: '#2C2C2C', fontFamily: 'DM Sans, sans-serif' }}
            />
            <motion.button
              whileHover={destination.trim() ? { background: '#C9A96E' } : {}}
              whileTap={destination.trim() ? { scale: 0.97 } : {}}
              onClick={handleSearch}
              style={{
                background: destination.trim() ? '#2C2C2C' : '#AAAAAA',
                color: '#F5F0E8', border: 'none', borderRadius: '100px',
                padding: '14px 32px', cursor: destination.trim() ? 'pointer' : 'not-allowed',
                fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif',
                whiteSpace: 'nowrap', transition: 'background 0.25s',
              }}
            >
              Search
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* ── VIDEO BG SECTION: Featured + Tools ── */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <video autoPlay muted loop playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}>
          <source src="https://www.pexels.com/download/video/6010489/" type="video/mp4" />
        </video>
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(to bottom, rgba(10,8,5,0.45) 50%, rgba(10,8,5,0.55) 80%, rgba(10,8,5,0.98) 100%)' }} />

        <div style={{ position: 'relative', zIndex: 2 }}>

          {/* ── FEATURED LISTINGS ── */}
          <section style={{ padding: '6rem 4rem 4rem', maxWidth: '1400px', margin: '0 auto' }}>
            <AnimatedSection>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                  <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Handpicked For You</p>
                  <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', lineHeight: 1.1 }}>
                    Featured stays &<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>experiences</em>
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {categories.map(cat => (
                    <motion.button key={cat} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={() => setActiveCategory(cat)}
                      style={{ padding: '8px 20px', borderRadius: '100px', border: activeCategory === cat ? '1px solid rgba(255,255,255,0.8)' : '1px solid rgba(255,255,255,0.2)', background: activeCategory === cat ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)', color: activeCategory === cat ? '#FFFFFF' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)', transition: 'all 0.2s' }}>
                      {cat}
                    </motion.button>
                  ))}
                </div>
              </div>
            </AnimatedSection>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '2rem' }}>
              {loadingListings
                ? [...Array(6)].map((_, i) => (
                    <AnimatedSection key={i} delay={i * 0.08}>
                      <div style={{ borderRadius: '20px', overflow: 'hidden', height: '360px', background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }} />
                    </AnimatedSection>
                  ))
                : filtered.length === 0
                  ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem' }}>
                      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px' }}>No {activeCategory.toLowerCase()} found</p>
                    </div>
                  )
                  : filtered.map((listing, i) => (
                    <AnimatedSection key={listing._id} delay={i * 0.08}>
                      <motion.div
                        whileHover={{ y: -8, boxShadow: '0 32px 64px rgba(0,0,0,0.5)' }}
                        onClick={() => navigate(`/listing/${listing._id}`)}
                        style={{ cursor: 'pointer', borderRadius: '20px', overflow: 'hidden', background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', transition: 'all 0.3s ease' }}>
                        <div style={{ position: 'relative', height: '260px', overflow: 'hidden' }}>
                          <motion.img whileHover={{ scale: 1.06 }} transition={{ duration: 0.5 }}
                            src={listing.images?.[0] || 'https://images.pexels.com/photos/1287460/pexels-photo-1287460.jpeg?auto=compress&cs=tinysrgb&w=800'}
                            alt={listing.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={e => { e.target.src = 'https://images.pexels.com/photos/1287460/pexels-photo-1287460.jpeg?auto=compress&cs=tinysrgb&w=800'; }} />
                          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)' }} />
                          <div style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', padding: '4px 14px', borderRadius: '100px', fontSize: '11px', fontWeight: '600', color: '#FFFFFF', letterSpacing: '1px', textTransform: 'uppercase' }}>
                            {listing.type}
                          </div>
                          {listing.featured && (
                            <div style={{ position: 'absolute', bottom: '16px', left: '16px', background: '#C9A96E', color: '#2C2C2C', padding: '4px 12px', borderRadius: '100px', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                              ⭐ Featured
                            </div>
                          )}
                         
                        </div>
                        <div style={{ padding: '20px 24px 24px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#FFFFFF', fontFamily: 'Syne, serif', lineHeight: '1.3', flex: 1, marginRight: '12px' }}>{listing.title}</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                              <FiStar style={{ color: '#C9A96E', fontSize: '12px' }} />
                              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>{listing.rating}</span>
                              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>({listing.reviewCount})</span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
                            <FiMapPin style={{ color: '#C9A96E', fontSize: '12px' }} />
                            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)' }}>{listing.city}, {listing.country}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                            {listing.tags?.slice(0, 3).map(tag => (
                              <span key={tag} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', padding: '2px 10px', borderRadius: '100px', fontSize: '11px', color: 'rgba(255,255,255,0.55)' }}>{tag}</span>
                            ))}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
                            <div>
                              <span style={{ fontSize: '20px', fontWeight: '600', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>₹{listing.price?.toLocaleString()}</span>
                              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}> / {listing.priceUnit}</span>
                            </div>
                            <motion.button
                              whileHover={{ background: '#C9A96E', color: '#2C2C2C', scale: 1.04 }} whileTap={{ scale: 0.96 }}
                              onClick={e => { e.stopPropagation(); navigate(`/listing/${listing._id}`); }}
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', padding: '8px 18px', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                              View <FiArrowRight size={12} />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatedSection>
                  ))
              }
            </div>

            <AnimatedSection delay={0.2}>
              <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                <motion.button
                  whileHover={{ background: 'rgba(255,255,255,0.15)', scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/explore')}
                  style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', padding: '16px 48px', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', fontWeight: '500', letterSpacing: '0.5px', transition: 'all 0.3s' }}>
                  Explore All Listings
                </motion.button>
              </div>
            </AnimatedSection>
          </section>

          {/* ── TOOLS SECTION ── */}
          <AnimatedSection>
            <section style={{ padding: '4rem 4rem 7rem', maxWidth: '1400px', margin: '0 auto' }}>
              <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Everything In One Place</p>
                <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', lineHeight: 1.1, margin: 0 }}>
                  Everything you need for your <br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>your perfect trip</em>
                </h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                {[
                  { icon: '🧳', label: 'Checklist Generator', to: '/checklist' },
                  { icon: '💰', label: 'Cost Calculator', to: '/calculator' },
                  { icon: '🌤️', label: 'Weather Guide', to: '/weather' },
                  { icon: '🎁', label: 'Gift Cards', to: '/gift-cards' },
                ].map((tool, i) => (
                  <motion.div key={i}
                    whileHover={{ y: -6, background: 'rgba(255,255,255,0.14)', boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => navigate(tool.to)}
                    style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px', padding: '24px', cursor: 'pointer', transition: 'all 0.25s', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{tool.icon}</div>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>{tool.label}</p>
                  </motion.div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
                {[
                  {   label: 'About Us', desc: 'Our story', to: '/about' },
                  {   label: 'How It Works', desc: 'Simple 4-step process', to: '/how-it-works' },
                  {   label: 'Become a Host', desc: 'List your space', to: '/register' },
                  {   label: 'Compare', desc: 'Side-by-side comparison', to: '/compare' },
                ].map((item, i) => (
                  <motion.div key={i}
                    whileHover={{ y: -4, background: 'rgba(255,255,255,0.12)' }} whileTap={{ scale: 0.97 }}
                    onClick={() => navigate(item.to)}
                    style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', transition: 'all 0.2s' }}>
                    <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                    <div>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif' }}>{item.label}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          </AnimatedSection>
        </div>
      </section>

      {/* ── WHY ODYSSEY ── */}
      <section style={{ background: '#2C2C2C', padding: '6rem 4rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <AnimatedSection>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '16px' }}>Why Odyssey</p>
              <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: '400', color: '#F5F0E8', fontFamily: 'Syne, serif' }}>
                Features you won't find<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>anywhere else</em>
              </h2>
            </div>
          </AnimatedSection>
          <div style={{ display: 'grid', textAlign: 'center', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2px' }}>
            {[
              { icon: '🗂️', title: 'Trip-Centric Dashboard', desc: 'All your bookings grouped under one trip.', link: '/trips' },
              { icon: '⚖️', title: 'Compare Listings', desc: 'Compare up to 3 stays or experiences side-by-side.', link: '/compare' },
              { icon: '💰', title: 'Cost Split', desc: 'per-person cost breakdown for group travels.', link: '/calculator' },
              { icon: '📋', title: 'Travel Checklist', desc: 'Auto-generated packing list tailored to your destination.', link: '/checklist' },
              { icon: '🛍️', title: 'Wishlists', desc: 'Save your Favorite listings with for future travel.', link: '/wishlist' },
              { icon: '🎁', title: 'Gift Cards', desc: 'Buy / Gift Your Favourite destinations with our Gift Cards.', link: '/gift-cards'}
            ].map((f, i) => (
              <AnimatedSection key={i} delay={i * 0.07}>
                <motion.div whileHover={{ background: 'rgba(255,255,255,0.06)', cursor: 'pointer' }} onClick={() => navigate(f.link)}
                  style={{ padding: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', transition: 'background 0.3s' }}>
                  <motion.div whileHover={{ scale: 1.2, rotate: 5 }} style={{ fontSize: '2rem', marginBottom: '16px', display: 'inline-block' }}>{f.icon}</motion.div>
                  <h3 style={{ fontSize: '18px', fontWeight: '500', color: '#F5F0E8', marginBottom: '8px', marginTop: '12px', fontFamily: 'Syne, serif' }}>{f.title}</h3>
                  <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', lineHeight: '1.7' }}>{f.desc}</p>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOST YOUR PLACE SECTION (NEW) ── */}
      <section style={{ background: '#1A1614', padding: '7rem 4rem', overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: '50%', height: '100%', opacity: 1 }}>
          <div style={{ width: '100%', height: '100%', backgroundImage: 'url(https://images.pexels.com/photos/30977255/pexels-photo-30977255.jpeg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        </div>
        <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6rem', alignItems: 'center' }}>
            <AnimatedSection>
              <div>
                <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '16px' }}>For Hosts</p>
                <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', lineHeight: 1.1, marginBottom: '1.5rem' }}>
                  Turn your space into<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>an experience</em>
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '16px', lineHeight: 1.8, marginBottom: '2.5rem', maxWidth: '460px' }}>
                  Whether it's a cozy homestay, a unique experience, or a professional service — Odyssey connects you with travelers who are ready to explore. List your space in minutes.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '2.5rem' }}>
                  {[
                    { icon: <FiShield size={16} />, text: 'Admin-verified listings build trust with travelers' },
                    { icon: <FiCheck size={16} />, text: 'Full control over pricing, availability, and house rules' },
                    { icon: <FiHome size={16} />, text: 'Host stays, experiences, services or curated packages' },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C9A96E', flexShrink: 0 }}>
                        {item.icon}
                      </div>
                      <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{item.text}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                  <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }}
                    onClick={() => navigate('/register')}
                    style={{ background: '#C9A96E', color: '#2C2C2C', border: 'none', padding: '16px 36px', borderRadius: '100px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                    Start Hosting →
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.04, background: 'rgba(255,255,255,0.1)' }} whileTap={{ scale: 0.96 }}
                    onClick={() => navigate('/how-it-works')}
                    style={{ background: 'none', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.25)', padding: '16px 36px', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                    Learn More
                  </motion.button>
                </div>
              </div>
            </AnimatedSection>

         
          </div>
        </div>
      </section>

      {/* ── DESTINATIONS MARQUEE ── */}
      <AnimatedSection>
        <section style={{ background: '#F5F0E8', padding: '2.5rem 0', overflow: 'hidden', borderTop: '1px solid #E8DDD0', borderBottom: '1px solid #E8DDD0' }}>
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            style={{ display: 'flex', gap: '4rem', whiteSpace: 'nowrap', width: 'max-content', alignItems: 'center' }}>
            {[...Array(2)].map((_, repeat) =>
              ['🏖️ Goa', '🏔️ Manali', '🐪 Jaipur', '🌿 Coorg', '🌊 Alleppey', '🏜️ Jaisalmer', '🗻 Rishikesh', '🌴 Andaman', '🌺 Munnar'].map((dest, i) => (
                <motion.span key={`${repeat}-${i}`}
                  whileHover={{ color: '#C9A96E', scale: 1.1 }}
                  onClick={() => navigate(`/explore?city=${dest.split(' ')[1]}`)}
                  style={{ fontSize: '1.05rem', color: '#8B7355', cursor: 'pointer', fontFamily: 'Syne, serif', letterSpacing: '1px', display: 'inline-block' }}>
                  {dest}
                </motion.span>
              ))
            )}
          </motion.div>
        </section>
      </AnimatedSection>

      {/* ── CTA ── */}
      <section style={{ position: 'relative', height: '90vh', overflow: 'hidden' }}>
        {/* Static image — no scale animation to avoid load stutter */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.pexels.com/photos/3872125/pexels-photo-3872125.jpeg?auto=compress&cs=tinysrgb&w=1920)',
          backgroundSize: 'cover', backgroundPosition: 'center',
        }} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.62)' }} />
        <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
          <AnimatedSection>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', color: '#FFFFFF', fontFamily: 'Syne, serif', fontWeight: '400', marginBottom: '1.5rem' }}>
              Ready to start your<br /><em style={{ color: '#E8D5B0', fontStyle: 'italic' }}>Odyssey?</em>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '2.5rem', fontSize: '16px' }}>
              Join travelers who plan their entire journey in one place.
            </p>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <motion.button whileHover={{ scale: 1.05, background: '#E8D5B0' }} whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/explore')}
                style={{ background: '#F5F0E8', color: '#2C2C2C', border: 'none', padding: '16px 40px', borderRadius: '100px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                Explore Now
              </motion.button>
              <motion.button whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.15)' }} whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/register')}
                style={{ background: 'none', color: '#F5F0E8', border: '1px solid rgba(255,255,255,0.45)', padding: '16px 40px', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                Become a Host
              </motion.button>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <LoginPrompt isOpen={showLoginPrompt} onClose={() => setShowLoginPrompt(false)} message="Sign in to save listings to your wishlist." />
    </div>
  );
}