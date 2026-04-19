import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiHeart, FiShield, FiStar, FiUsers, FiGlobe, FiZap } from 'react-icons/fi';

const TEAM = [
  { name: 'Rishit Singh', role: 'Founder & CEO', avatar: 'R', color: '#C9A96E', bio: 'Passionate traveler and tech entrepreneur who built Odyssey to fix everything broken about booking travel.', trips: 4 },

];

const VALUES = [
  { icon: <FiHeart size={22} />, title: 'Travel First', desc: 'Every decision we make starts with one question: does this make travel better? Not more profitable. Better.', color: '#AA6A6A', bg: '#F8EDEC' },
  { icon: <FiShield size={22} />, title: 'Trust Above All', desc: 'We verify every host, protect every booking and stand behind every experience we list on our platform.', color: '#6A7AAA', bg: '#EDF0F8' },
  { icon: <FiStar size={22} />, title: 'Quality Over Quantity', desc: 'We\'d rather have 50 exceptional listings than 10,000 mediocre ones. Curation is our superpower.', color: '#C9A96E', bg: '#FDF6EC' },
  { icon: <FiUsers size={22} />, title: 'Community Driven', desc: 'Odyssey is built by travelers, for travelers. Every feature you see was requested by our community.', color: '#6A9A6A', bg: '#EDF4ED' },
  { icon: <FiGlobe size={22} />, title: 'India First', desc: 'We\'re proudly built more focused for India — understanding our roads, festivals, seasons and the warmth of Indian hospitality.', color: '#8B7355', bg: '#F5F0E8' },
  { icon: <FiZap size={22} />, title: 'Move Fast', desc: 'We ship features weekly, listen to feedback daily and believe the best product is one that\'s always improving.', color: '#9B8BAF', bg: '#F0EDF8' },
];

const MILESTONES = [
  { year: '2025', title: 'The Idea', desc: 'Rishit books a trip to Goa, uses 4 different apps, and decides there must be a better way.' },
  { year: '2026', title: 'Odyssey beta', desc: 'Started Building the Platform  — Stays, Experiences, Services, Packages and the Comparison tools.' },
  { year: 'Today', title: 'Odyssey', desc: 'Fully Functional Web App Odyssey is Live For Travelers & Hosts and the Surprising part is The journey has just begun.' },
];

const STATS = [
  { value: '500K+', label: 'Travelers', icon: '✈️' },
  { value: '10K+', label: 'Listings', icon: '🏨' },
  { value: '200+', label: 'Cities', icon: '🗺️' },
  { value: '4.8★', label: 'Avg Rating', icon: '⭐' },
  { value: '₹50Cr+', label: 'Saved by Users', icon: '💰' },
  { value: '98%', label: 'Satisfaction', icon: '❤️' },
];

const AnimatedSection = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.6, delay }}
  >
    {children}
  </motion.div>
);

export default function AboutUs() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* ── GLASS HERO ── */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '6rem 4rem 5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)' }} />
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '16px' }}>Our Story</p>
            <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', color: '#FFFFFF', marginBottom: '20px', lineHeight: 1.1 }}>
              We believe travel should be<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>effortless & extraordinary</em>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '17px', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.8 }}>
              Odyssey was born from a simple frustration — planning a trip required too many apps, too many tabs and too much stress. So I built the platform I always wished existed.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                style={{ padding: '14px 28px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '100px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: '8px', transition: 'background 0.2s' }}>
                Start Exploring <FiArrowRight size={15} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/register')}
                style={{ padding: '14px 28px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
                Become a Host
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

 
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '5rem 2rem' }}>

        {/* MISSION */}
        <AnimatedSection>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', marginBottom: '6rem' }}>
            <div>
              <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '16px' }}>Our Mission</p>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.5rem', color: '#FFFFFF', marginBottom: '20px', lineHeight: 1.2 }}>One platform for your entire journey</h2>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: '1.9', marginBottom: '16px' }}>
                We started Odyssey because travel planning was broken. You needed one app for flights, another for hotels, a third for experiences and a fourth to split costs with friends.
              </p>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: '1.9', marginBottom: '24px' }}>
                Odyssey brings it all together — stays, experiences, local services, packages, itinerary planning, cost splitting and travel tools — all in one beautifully designed platform built specifically for Indian travelers.
              </p>
              <motion.button whileHover={{ scale: 1.04, x: 4 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/how-it-works')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: '#C9A96E', fontFamily: 'DM Sans, sans-serif', padding: 0 }}>
                See how it works <FiArrowRight size={15} />
              </motion.button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&q=80', style: { borderRadius: '20px 20px 4px 20px', marginTop: '24px' } },
                { img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80', style: { borderRadius: '20px 20px 20px 4px' } },
                { img: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=80', style: { borderRadius: '20px 4px 20px 20px' } },
                { img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&q=80', style: { borderRadius: '4px 20px 20px 20px', marginTop: '-24px' } },
              ].map((item, i) => (
                <motion.div key={i} whileHover={{ scale: 1.04, zIndex: 10 }}
                  style={{ height: '160px', overflow: 'hidden', position: 'relative', ...item.style, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                  <img src={item.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* VALUES */}
        <AnimatedSection delay={0.1}>
          <div style={{ marginBottom: '6rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>What We Stand For</p>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.2rem', color: '#FFFFFF', margin: 0 }}>Our Values</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {VALUES.map((val, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                  style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '28px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: `${val.color}25`, border: `1px solid ${val.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: val.color, marginBottom: '16px' }}>{val.icon}</div>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '8px' }}>{val.title}</h3>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', lineHeight: '1.7', margin: 0 }}>{val.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* TIMELINE */}
        <AnimatedSection delay={0.1}>
          <div style={{ marginBottom: '6rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>How We Got Here</p>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.2rem', color: '#FFFFFF', margin: 0 }}>Our Journey</h2>
            </div>
            <div style={{ position: 'relative', maxWidth: '700px', margin: '0 auto' }}>
              <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.1)', transform: 'translateX(-50%)' }} />
              {MILESTONES.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  style={{ display: 'flex', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end', marginBottom: '2rem', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '50%', top: '20px', transform: 'translateX(-50%)', width: '12px', height: '12px', borderRadius: '50%', background: i === MILESTONES.length - 1 ? '#C9A96E' : 'rgba(255,255,255,0.4)', border: '3px solid rgba(0,0,0,0.3)', zIndex: 1 }} />
                  <div style={{ width: '44%', background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px', padding: '20px 22px', marginLeft: i % 2 === 0 ? 0 : 'auto', marginRight: i % 2 === 0 ? 'auto' : 0 }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#C9A96E', letterSpacing: '1px', textTransform: 'uppercase' }}>{m.year}</span>
                    <h4 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1rem', color: '#FFFFFF', margin: '4px 0 6px' }}>{m.title}</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.55)', lineHeight: '1.6' }}>{m.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* TEAM */}
        <AnimatedSection delay={0.1}>
          <div style={{ marginBottom: '6rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>The People Behind Odyssey</p>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.2rem', color: '#FFFFFF', margin: 0 }}>Meet the Team (yaa, It's Just Me!)
              </h2>
            </div>
            <div style={{ display: 'grid' }}>
              {TEAM.map((member, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                  style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '28px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: `linear-gradient(135deg, ${member.color}, #8B7355)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, serif', flexShrink: 0 }}>{member.avatar}</div>
                    <div>
                      <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1rem', color: '#FFFFFF', margin: 0 }}>{member.name}</h3>
                      <p style={{ margin: '2px 0 0', fontSize: '12px', color: member.color, fontWeight: '600' }}>{member.role}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', lineHeight: '1.7', marginBottom: '14px' }}>{member.bio}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
                    <span>✈️</span> {member.trips} countries visited
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection delay={0.1}>
          <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '28px', padding: '4rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)' }} />
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} style={{ fontSize: '3.5rem', marginBottom: '16px' }}>✈️</motion.div>
            <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.2rem', color: '#FFFFFF', marginBottom: '12px' }}>
              Ready to start your<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Odyssey?</em>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', marginBottom: '2rem', maxWidth: '440px', margin: '0 auto 2rem' }}>
              Join travelers who've discovered a better way to explore the world.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                style={{ padding: '14px 32px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '100px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                Explore Stays →
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/register')}
                style={{ padding: '14px 32px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)' }}>
                Create Account
              </motion.button>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
  }