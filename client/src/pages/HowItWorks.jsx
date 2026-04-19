import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowRight, FiSearch, FiCalendar, FiStar, FiShield, FiCheck, FiChevronDown } from 'react-icons/fi';

const TRAVELER_STEPS = [
  {
    step: '01', title: 'Search & Discover',
    desc: 'Browse verified stays, experiences, services and curated packages across India & overseas. Use smart filters to find exactly what fits your vibe, budget and dates.',
    features: ['Smart search with filters', 'Compare up to 3 listings'],
    image: 'https://images.pexels.com/photos/592753/pexels-photo-592753.jpeg',
    color: '#6A7AAA', bg: '#EDF0F8',
  },
  {
    step: '02', title: 'Plan Your Trip',
    desc: 'Use our Trip Dashboard to build a complete itinerary — add stays, experiences and services, view the whole cost breakdown, generate a packing checklist.',
    features: ['Trip cost calculator', 'Packing checklist generator'],
    image: ' https://images.pexels.com/photos/28448335/pexels-photo-28448335.jpeg',
    color: '#C9A96E', bg: '#FDF6EC',
  },
  {
    step: '03', title: 'Book Securely',
    desc: 'Book instantly, Pay securely via Razorpay — UPI, cards, net banking, EMI all supported. Your money is held safely until check-in.',
    features: ['Instant booking', 'Razorpay secure payments', 'UPI, cards, EMI supported', 'Money held until check-in'],
    image: 'https://images.pexels.com/photos/7310015/pexels-photo-7310015.jpeg',
    color: '#6A9A6A', bg: '#EDF4ED',
  },
  {
    step: '04', title: 'Travel & Enjoy',
    desc: 'Show up and enjoy. Your host will be expecting you. After your stay, leave an honest review to help the community.',
    features: [],
    image: 'https://images.pexels.com/photos/10315150/pexels-photo-10315150.jpeg',
    color: '#AA6A6A', bg: '#F8EDEC',
  },
];

const HOST_STEPS = [
  {
    step: '01',  title: 'List Your Space',
    desc: 'Create a listing in under 10 minutes. Add photos, set your price and more detail about the property',
    features: ['Easy listing setup', 'Location Photo Uploads', 'Amenities / Features Descriptions '],
    image: 'https://images.pexels.com/photos/35698264/pexels-photo-35698264.jpeg',
    color: '#C9A96E', bg: '#FDF6EC',
  },
  {
    step: '02',  title: 'Get Verified',
    desc: 'Our trust team reviews your listing within 24 hours.',
    features: ['24-hour review process','Live Listing on Approval'],
    image: 'https://images.pexels.com/photos/12798522/pexels-photo-12798522.jpeg',
    color: '#6A7AAA', bg: '#EDF0F8',
  },
  {
    step: '03',  title: 'See Incoming Bookings',
    desc: 'View all Traveler Details from your Host Dashboard',
    features: [],
    image: 'https://images.pexels.com/photos/19915766/pexels-photo-19915766.jpeg',
    color: '#6A9A6A', bg: '#EDF4ED',
  },

];

const FAQS = [
  { q: 'Is Odyssey free to use?', a: 'Odyssey is Completely free for travelers. We charge a small service fee at checkout (usually 3-5%) No hidden charges.' },
  { q: 'How does Odyssey verify listings?', a: 'Every listing goes through a manual review by our trust team within 24 hours. We check photos, amenities, host identity and location before approving.' },
  { q: 'What types of properties can I list?', a: 'Homes, apartments, villas, treehouses, houseboats, glamping sites, heritage havelis and more. If people can stay there, you can list it.' },
  { q: 'Is my payment secure?', a: 'Yes — we use Razorpay for all payments, which is PCI DSS compliant. We never store your card details and your money is held in escrow until check-in.' },
  { q: 'How is Odyssey different from other platforms?', a: 'Use our website for 10 minutes, you will find out on your own.' },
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

export default function HowItWorks() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('traveler');
  const [openFaq, setOpenFaq] = useState(null);

  const steps = activeTab === 'traveler' ? TRAVELER_STEPS : HOST_STEPS;
return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* ── GLASS HERO ── */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '5rem 4rem 4rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)' }} />
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '16px' }}>Simple. Transparent. Trustworthy.</p>
            <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2.2rem, 4vw, 3.8rem)', color: '#FFFFFF', marginBottom: '16px', lineHeight: 1.1 }}>
              How Odyssey<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Works</em>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '16px', maxWidth: '520px', margin: '0 auto 2.5rem', lineHeight: 1.8 }}>
              Whether you're planning your next adventure or listing your space, Odyssey makes it effortless in just a few steps.
            </p>
            <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '4px', gap: '4px' }}>
              {[{ id: 'traveler', label: "✈️ I'm a Traveler" }, { id: 'host', label: "🏠 I'm a Host" }].map(tab => (
                <motion.button key={tab.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setActiveTab(tab.id)}
                  style={{ padding: '12px 28px', borderRadius: '100px', border: 'none', background: activeTab === tab.id ? '#FFFFFF' : 'transparent', color: activeTab === tab.id ? '#2C2C2C' : 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '14px', fontWeight: activeTab === tab.id ? '700' : '400', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.3s' }}>
                  {tab.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '5rem 2rem' }}>

        {/* STEPS */}
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} style={{ marginBottom: '6rem' }}>
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * 0.1 }}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', marginBottom: '5rem', direction: i % 2 === 0 ? 'ltr' : 'rtl' }}>
                <div style={{ direction: 'ltr' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <span style={{ fontSize: '2rem' }}>{step.icon}</span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: step.color, letterSpacing: '2px', textTransform: 'uppercase' }}>Step {step.step}</span>
                  </div>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2rem', color: '#FFFFFF', marginBottom: '16px', lineHeight: 1.2 }}>{step.title}</h2>
                  <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: '1.9', marginBottom: '20px' }}>{step.desc}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {step.features.map((f, j) => (
                      <motion.div key={j} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: j * 0.07 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: `${step.color}25`, border: `1px solid ${step.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <FiCheck size={11} color={step.color} />
                        </div>
                        <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)' }}>{f}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
                <div style={{ direction: 'ltr' }}>
                  {step.image ? (
                    <motion.div whileHover={{ scale: 1.03 }} style={{ borderRadius: '24px', overflow: 'hidden', boxShadow: '0 16px 56px rgba(0,0,0,0.5)', height: '300px' }}>
                      <img src={step.image} alt={step.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </motion.div>
                  ) : (
                    <motion.div whileHover={{ scale: 1.03 }}
                      style={{ borderRadius: '24px', background: `${step.color}15`, border: `1px solid ${step.color}30`, height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 48px rgba(0,0,0,0.3)' }}>
                      <span style={{ fontSize: '6rem' }}>{step.icon}</span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* FAQ */}
        <AnimatedSection delay={0.1}>
          <div style={{ marginBottom: '6rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Got Questions?</p>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.2rem', color: '#FFFFFF', margin: 0 }}>Frequently Asked Questions</h2>
            </div>
            <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {FAQS.map((faq, i) => (
                <motion.div key={i} layout
                  style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: `1px solid ${openFaq === i ? 'rgba(201,169,110,0.4)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '16px', overflow: 'hidden', transition: 'border 0.2s' }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    style={{ width: '100%', padding: '18px 22px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', textAlign: 'left' }}>
                    <span style={{ fontSize: '15px', fontWeight: '500', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif' }}>{faq.q}</span>
                    <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.25 }}
                      style={{ flexShrink: 0, color: openFaq === i ? '#C9A96E' : 'rgba(255,255,255,0.35)' }}>
                      <FiChevronDown size={18} />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                        <p style={{ margin: 0, padding: '0 22px 18px', fontSize: '14px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.8' }}>{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* FINAL CTA */}
        <AnimatedSection delay={0.1}>
          <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '28px', padding: '4rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)' }} />
            <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2rem', color: '#FFFFFF', marginBottom: '12px' }}>Ready to experience it yourself?</h2>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
              {activeTab === 'traveler' ? (
                <>
                  <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                    style={{ padding: '14px 32px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '100px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                    Start Exploring →
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/register')}
                    style={{ padding: '14px 32px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)' }}>
                    Create Account
                  </motion.button>
                </>
              ) : (
                <>
                  <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/host')}
                    style={{ padding: '14px 32px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '100px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                    Become a Host →
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/register')}
                    style={{ padding: '14px 32px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)' }}>
                    Create Account
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}