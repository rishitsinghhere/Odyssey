import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiUser, FiCheck, FiGift, FiX, FiLock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const CARD_DESIGNS = [
  { id: 'beach',    name: 'Beach Escape',      emoji: '🏖️', gradient: 'linear-gradient(135deg, #2980B9 0%, #6DD5FA 50%, #FFFFFF 100%)', textColor: '#FFFFFF', accentColor: 'rgba(255,255,255,0.85)' },
  { id: 'mountain', name: 'Mountain Adventure', emoji: '🏔️', gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #2C5F2E 100%)', textColor: '#FFFFFF', accentColor: 'rgba(201,169,110,0.9)' },
  { id: 'heritage', name: 'Royal Heritage',     emoji: '🏰', gradient: 'linear-gradient(135deg, #C9A96E 0%, #8B5E3C 50%, #2C2C2C 100%)', textColor: '#FFFFFF', accentColor: 'rgba(255,236,210,0.9)' },
  { id: 'jungle',   name: 'Jungle Explorer',    emoji: '🌿', gradient: 'linear-gradient(135deg, #134E5E 0%, #2C5F2E 50%, #71B280 100%)', textColor: '#FFFFFF', accentColor: 'rgba(255,255,255,0.85)' },
  { id: 'classic',  name: 'Classic Odyssey',    emoji: '✈️', gradient: 'linear-gradient(135deg, #2C2C2C 0%, #4A4A4A 50%, #C9A96E 100%)', textColor: '#FFFFFF', accentColor: '#C9A96E' },
];

const AMOUNTS  = [1000, 2000, 5000, 10000, 25000, 50000];
const OCCASIONS = ['Birthday 🎂', 'Anniversary 💑', 'Wedding 💍', 'Graduation 🎓', 'Just Because 💝', 'Farewell 👋'];

export default function GiftCards() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user }  = useAuth();

  const [selectedDesign, setSelectedDesign] = useState(CARD_DESIGNS[4]);
  const [selectedAmount, setSelectedAmount] = useState(5000);
  const [customAmount,   setCustomAmount]   = useState('');
  const [occasion,       setOccasion]       = useState('Birthday 🎂');
  const [recipientName,  setRecipientName]  = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName,     setSenderName]     = useState(user?.name || '');
  const [message,        setMessage]        = useState('');
  const [step,           setStep]           = useState(1);
  const [purchased,      setPurchased]      = useState(false);
  const [processing,     setProcessing]     = useState(false);
  const [focusedField,   setFocusedField]   = useState(null);
  const [giftedListing,  setGiftedListing]  = useState(null);

  // Track if amount is locked (came from listing)
  const [amountLocked, setAmountLocked] = useState(false);

  useEffect(() => {
    const gl = location.state?.giftListing;
    if (gl) {
      setGiftedListing(gl);
      // Lock amount to listing price
      const matched = AMOUNTS.find(a => a === gl.price);
      if (matched) { setSelectedAmount(matched); setCustomAmount(''); }
      else          { setCustomAmount(String(gl.price)); setSelectedAmount(null); }
      setAmountLocked(true);
      setMessage(`Enjoy this amazing ${gl.type?.toLowerCase()} — "${gl.title}" in ${gl.city}! I think you'd love it. 🌍`);
    }
    if (user?.name) setSenderName(user.name);
  }, []);

  const finalAmount = customAmount ? parseInt(customAmount) : selectedAmount;

  // ── Razorpay payment handler ─────────────────────────────
  const handlePurchase = async () => {
    if (!recipientName.trim()) return toast.error('Recipient name is required');
    if (!recipientEmail.trim()) return toast.error('Recipient email is required');
    if (!/\S+@\S+\.\S+/.test(recipientEmail)) return toast.error('Enter a valid email');
    if (!senderName.trim()) return toast.error('Your name is required');
    if (!finalAmount || finalAmount < 500) return toast.error('Minimum gift card amount is ₹500');

    setProcessing(true);
    try {
      // Create Razorpay order
      const orderRes = await api.post('/payments/create-order', {
        amount: finalAmount,
        receipt: `gift_${Date.now()}`,
      });
      const order = orderRes.data?.order;
      if (!order) throw new Error('Could not create payment order');

      // Open Razorpay checkout
      const options = {
        key:         import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount:      order.amount,
        currency:    order.currency,
        order_id:    order.id,
        name:        'Odyssey Gift Card',
        description: `Gift Card for ${recipientName}`,
        image:       'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=100',
        prefill: {
          name:  user?.name  || senderName,
          email: user?.email || '',
        },
        theme: { color: '#C9A96E' },
        handler: async (response) => {
          try {
            // Verify payment
            await api.post('/payments/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
            });

            // Send gift card email
            await api.post('/payments/send-gift-card', {
              recipientEmail,
              recipientName,
              senderName,
              amount: finalAmount,
              message,
              occasion,
              design: selectedDesign.name,
              giftedListing: giftedListing || null,
            });

            setPurchased(true);
            toast.success('🎁 Gift card sent successfully!');
          } catch {
            toast.error('Payment verified but email failed. Please contact support.');
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            toast.error('Payment cancelled');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  // ── Gift card visual preview ──────────────────────────────
  const GiftCardPreview = ({ large = false }) => (
    <motion.div whileHover={large ? {} : { scale: 1.02, rotate: 1 }}
      style={{ background: selectedDesign.gradient, borderRadius: large ? '28px' : '20px', padding: large ? '36px' : '24px', position: 'relative', overflow: 'hidden', boxShadow: large ? '0 24px 64px rgba(0,0,0,0.3)' : '0 12px 36px rgba(0,0,0,0.2)', aspectRatio: '1.6 / 1.1' }}>
      <div style={{ position: 'absolute', top: '-30%', right: '-10%', width: '60%', height: '120%', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
      <div style={{ position: 'absolute', bottom: '-40%', left: '-10%', width: '50%', height: '100%', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: large ? '2rem' : '1rem', position: 'relative', zIndex: 1 }}>
        <div>
          <p style={{ margin: 0, fontSize: large ? '13px' : '10px', color: selectedDesign.accentColor, letterSpacing: '2px', textTransform: 'uppercase', fontWeight: '600' }}>Odyssey</p>
          <p style={{ margin: '2px 0 0', fontSize: large ? '11px' : '9px', color: 'rgba(255,255,255,0.5)', letterSpacing: '1px', textTransform: 'uppercase' }}>
            {giftedListing ? `${giftedListing.type} Gift` : 'Gift Card'}
          </p>
        </div>
        <span style={{ fontSize: large ? '2rem' : '1.5rem' }}>{selectedDesign.emoji}</span>
      </div>
      {giftedListing && (
        <div style={{ position: 'relative', zIndex: 1, marginBottom: large ? '1rem' : '0.5rem' }}>
          <p style={{ margin: 0, fontSize: large ? '12px' : '9px', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px' }}>{giftedListing.city}, {giftedListing.country}</p>
          <p style={{ margin: '3px 0 0', fontSize: large ? '15px' : '11px', fontWeight: '600', color: selectedDesign.textColor, lineHeight: 1.3 }}>{giftedListing.title}</p>
        </div>
      )}
      <div style={{ position: 'relative', zIndex: 1, marginBottom: large ? '2rem' : '1.2rem' }}>
        <p style={{ margin: 0, fontSize: large ? '3rem' : '2rem', fontWeight: '800', color: selectedDesign.textColor, fontFamily: 'Syne, sans-serif', lineHeight: 1 }}>₹{finalAmount?.toLocaleString() || '0'}</p>
        <p style={{ margin: '6px 0 0', fontSize: large ? '13px' : '10px', color: 'rgba(255,255,255,0.6)' }}>Travel Credit</p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative', zIndex: 1 }}>
        <div>
          {recipientName && <p style={{ margin: 0, fontSize: large ? '14px' : '11px', color: selectedDesign.textColor, fontWeight: '600' }}>For: {recipientName}</p>}
          {senderName    && <p style={{ margin: '2px 0 0', fontSize: large ? '11px' : '9px', color: 'rgba(255,255,255,0.5)' }}>From: {senderName}</p>}
          {!recipientName && <p style={{ margin: 0, fontSize: large ? '13px' : '10px', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>{selectedDesign.name}</p>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: 0, fontSize: large ? '10px' : '8px', color: 'rgba(255,255,255,0.35)', letterSpacing: '1px', textTransform: 'uppercase' }}>Valid 12 months</p>
          <p style={{ margin: '2px 0 0', fontSize: large ? '11px' : '9px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.3)', letterSpacing: '2px' }}>XXXX-XXXX-XXXX</p>
        </div>
      </div>
    </motion.div>
  );

  // ── Success screen ────────────────────────────────────────
  if (purchased) {
    return (
      <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', maxWidth: '500px', padding: '2rem' }}>
          <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }} transition={{ duration: 0.6 }} style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>🎉</motion.div>
          <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.2rem', color: '#FFFFFF', marginBottom: '10px' }}>Gift Card Sent!</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px', marginBottom: '2rem', lineHeight: 1.7 }}>
            Your ₹{finalAmount?.toLocaleString()} gift card has been sent to <strong style={{ color: '#C9A96E' }}>{recipientEmail}</strong>. {recipientName} is going to love it!
          </p>
          {giftedListing && (
            <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '16px', padding: '16px', marginBottom: '1.5rem', display: 'flex', gap: '12px', alignItems: 'center', textAlign: 'left' }}>
              {giftedListing.image && <img src={giftedListing.image} alt="" style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />}
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#C9A96E', fontWeight: '600', marginBottom: '3px' }}>Gifted Experience</p>
                <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '500' }}>{giftedListing.title}</p>
                <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{giftedListing.city}, {giftedListing.country}</p>
              </div>
            </div>
          )}
          <div style={{ maxWidth: '340px', margin: '0 auto 2rem' }}><GiftCardPreview large={false} /></div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => { setPurchased(false); setStep(1); setRecipientName(''); setRecipientEmail(''); setMessage(''); setGiftedListing(null); setAmountLocked(false); }}
              style={{ padding: '13px 24px', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif' }}>
              Send Another
            </motion.button>
            <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
              style={{ padding: '13px 24px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
              Explore Stays →
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* HEADER */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '4rem 4rem 3rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)' }} />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Give the Gift of Travel</p>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3.5rem)', color: '#FFFFFF', marginBottom: '12px', lineHeight: 1.1 }}>
            Gift<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Cards</em>
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '3rem 2rem' }}>

        {/* Gifted listing banner */}
        {giftedListing && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: 'rgba(201,169,110,0.12)', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '16px', padding: '16px 20px', marginBottom: '2rem', display: 'flex', gap: '14px', alignItems: 'center' }}>
            {giftedListing.image && <img src={giftedListing.image} alt={giftedListing.title} style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />}
            <div style={{ flex: 1 }}>
              <p style={{ margin: '0 0 3px', fontSize: '12px', fontWeight: '700', color: '#C9A96E', textTransform: 'uppercase', letterSpacing: '1px' }}>Gifting this experience</p>
              <p style={{ margin: 0, fontSize: '15px', color: '#FFFFFF', fontWeight: '600' }}>{giftedListing.title}</p>
              <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{giftedListing.city}, {giftedListing.country} · ₹{giftedListing.price?.toLocaleString()} / {giftedListing.priceUnit}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '100px', padding: '6px 12px', flexShrink: 0 }}>
              <FiLock size={11} color="#C9A96E" />
              <span style={{ fontSize: '12px', color: '#C9A96E', fontWeight: '600' }}>Amount locked</span>
            </div>
          </motion.div>
        )}

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '3rem', maxWidth: '400px' }}>
          {['Design', 'Details', 'Preview'].map((s, i) => {
            const stepNum = i + 1;
            const isActive = step === stepNum;
            const isDone   = step > stepNum;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <motion.div animate={{ background: isDone ? '#8BCF8B' : isActive ? '#C9A96E' : 'rgba(255,255,255,0.15)' }}
                    style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: isDone || isActive ? '#2C2C2C' : 'rgba(255,255,255,0.4)', transition: 'background 0.3s', flexShrink: 0 }}>
                    {isDone ? <FiCheck size={14} /> : stepNum}
                  </motion.div>
                  <span style={{ fontSize: '13px', fontWeight: isActive ? '600' : '400', color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>{s}</span>
                </div>
                {i < 2 && <div style={{ flex: 1, height: '1px', background: step > stepNum ? '#8BCF8B' : 'rgba(255,255,255,0.15)', margin: '0 12px', transition: 'background 0.3s' }} />}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', alignItems: 'start' }}>

          {/* LEFT PANEL */}
          <AnimatePresence mode="wait">

            {/* STEP 1 — DESIGN & AMOUNT */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Card designs */}
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                    <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '20px' }}>🎨 Choose a Design</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                      {CARD_DESIGNS.map(design => (
                        <motion.div key={design.id} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}
                          onClick={() => setSelectedDesign(design)}
                          style={{ cursor: 'pointer', position: 'relative', borderRadius: '16px', overflow: 'hidden', border: `2.5px solid ${selectedDesign.id === design.id ? '#C9A96E' : 'transparent'}`, transition: 'border 0.2s' }}>
                          <div style={{ background: design.gradient, padding: '20px 16px', aspectRatio: '1.6 / 1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '1.3rem' }}>{design.emoji}</span>
                            <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.8)', fontWeight: '600' }}>{design.name}</p>
                          </div>
                          {selectedDesign.id === design.id && (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                              style={{ position: 'absolute', top: '8px', right: '8px', width: '22px', height: '22px', borderRadius: '50%', background: '#C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <FiCheck size={11} color="#2C2C2C" />
                            </motion.div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Amount — locked if from listing */}
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                    <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      💰 Amount
                      {amountLocked && (
                        <span style={{ fontSize: '11px', color: '#C9A96E', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', padding: '2px 10px', borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FiLock size={10} /> Locked to listing price
                        </span>
                      )}
                    </h3>
                    {amountLocked ? (
                      <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '14px', padding: '20px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#C9A96E', fontFamily: 'Syne, sans-serif' }}>₹{finalAmount?.toLocaleString()}</p>
                        <p style={{ margin: '6px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>Fixed at listing price · cannot be changed when gifting a listing</p>
                      </div>
                    ) : (
                      <>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
                          {AMOUNTS.map(amt => (
                            <motion.button key={amt} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                              onClick={() => { setSelectedAmount(amt); setCustomAmount(''); }}
                              style={{ padding: '14px', borderRadius: '14px', border: `1.5px solid ${selectedAmount === amt && !customAmount ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)'}`, background: selectedAmount === amt && !customAmount ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.06)', color: selectedAmount === amt && !customAmount ? '#C9A96E' : 'rgba(255,255,255,0.8)', cursor: 'pointer', fontSize: '15px', fontWeight: '700', fontFamily: 'Syne, sans-serif', transition: 'all 0.2s' }}>
                              ₹{amt.toLocaleString()}
                            </motion.button>
                          ))}
                        </div>
                        <div style={{ position: 'relative', border: `1.5px solid ${focusedField === 'custom' ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', boxShadow: focusedField === 'custom' ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none', transition: 'all 0.2s' }}>
                          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontWeight: '700', color: '#C9A96E', fontSize: '16px' }}>₹</span>
                          <input type="number" placeholder="Custom amount (min ₹500)" value={customAmount}
                            onChange={e => { setCustomAmount(e.target.value); setSelectedAmount(null); }}
                            onFocus={() => setFocusedField('custom')} onBlur={() => setFocusedField(null)}
                            style={{ width: '100%', padding: '13px 16px 13px 36px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Occasion */}
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                    <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '16px' }}>🎊 Occasion</h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {OCCASIONS.map(occ => (
                        <motion.button key={occ} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setOccasion(occ)}
                          style={{ padding: '8px 16px', borderRadius: '100px', border: `1.5px solid ${occasion === occ ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)'}`, background: occasion === occ ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.06)', color: occasion === occ ? '#C9A96E' : 'rgba(255,255,255,0.65)', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: occasion === occ ? '600' : '400', transition: 'all 0.2s' }}>
                          {occ}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }} onClick={() => setStep(2)}
                    style={{ width: '100%', padding: '16px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '16px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                    Continue to Details →
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* STEP 2 — DETAILS */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '32px' }}>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.2rem', color: '#FFFFFF', marginBottom: '24px' }}>💌 Recipient Details</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {[
                      { key: 'rName',  label: 'Recipient Name',  placeholder: "Friend's name",    value: recipientName,  setter: setRecipientName,  icon: <FiUser size={15} /> },
                      { key: 'rEmail', label: 'Recipient Email', placeholder: 'friend@email.com', value: recipientEmail, setter: setRecipientEmail, icon: <FiMail size={15} /> },
                      { key: 'sName',  label: 'Your Name',       placeholder: 'Your name',        value: senderName,     setter: setSenderName,     icon: <FiUser size={15} /> },
                    ].map(field => (
                      <div key={field.key}>
                        <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                        <div style={{ position: 'relative', border: `1.5px solid ${focusedField === field.key ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', transition: 'all 0.2s', boxShadow: focusedField === field.key ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none' }}>
                          <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: focusedField === field.key ? '#C9A96E' : 'rgba(255,255,255,0.3)' }}>{field.icon}</div>
                          <input type="text" placeholder={field.placeholder} value={field.value} onChange={e => field.setter(e.target.value)}
                            onFocus={() => setFocusedField(field.key)} onBlur={() => setFocusedField(null)}
                            style={{ width: '100%', padding: '13px 16px 13px 44px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
                        </div>
                      </div>
                    ))}

                    {/* Message */}
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Personal Message</label>
                      <div style={{ border: `1.5px solid ${focusedField === 'msg' ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '14px', background: 'rgba(255,255,255,0.08)', boxShadow: focusedField === 'msg' ? '0 0 0 4px rgba(201,169,110,0.1)' : 'none', transition: 'all 0.2s' }}>
                        <textarea placeholder={`Write a heartfelt message...`} value={message} onChange={e => setMessage(e.target.value)}
                          onFocus={() => setFocusedField('msg')} onBlur={() => setFocusedField(null)} rows={3}
                          style={{ width: '100%', padding: '14px 16px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box', resize: 'none' }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setStep(1)}
                      style={{ padding: '14px 20px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)' }}>
                      ← Back
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }}
                      onClick={() => setStep(3)} disabled={!recipientName || !recipientEmail || !senderName}
                      style={{ flex: 1, padding: '14px', background: recipientName && recipientEmail && senderName ? '#C9A96E' : 'rgba(255,255,255,0.1)', color: recipientName && recipientEmail && senderName ? '#2C2C2C' : 'rgba(255,255,255,0.3)', border: 'none', borderRadius: '14px', fontSize: '14px', fontWeight: '700', cursor: recipientName && recipientEmail && senderName ? 'pointer' : 'not-allowed', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                      Preview Gift Card →
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3 — PREVIEW + PAY */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ maxWidth: '480px' }}><GiftCardPreview large={true} /></div>
                  {message && (
                    <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px' }}>
                      <p style={{ margin: '0 0 6px', fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Message</p>
                      <p style={{ margin: 0, fontSize: '15px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.7', fontStyle: 'italic' }}>"{message}"</p>
                      <p style={{ margin: '10px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>— {senderName}</p>
                    </div>
                  )}

                  {/* Payment notice */}
                  <div style={{ background: 'rgba(106,154,106,0.1)', border: '1px solid rgba(106,154,106,0.25)', borderRadius: '14px', padding: '14px 18px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>🔒</span>
                    <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
                      Secure payment via Razorpay. The gift card will be emailed to <strong style={{ color: '#FFFFFF' }}>{recipientEmail}</strong> immediately after payment.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setStep(2)}
                      style={{ padding: '14px 20px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)' }}>
                      ← Edit
                    </motion.button>
                    <motion.button whileHover={{ scale: processing ? 1 : 1.02, background: processing ? undefined : '#D4B480' }} whileTap={{ scale: 0.98 }}
                      onClick={handlePurchase} disabled={processing}
                      style={{ flex: 1, padding: '14px', background: processing ? 'rgba(255,255,255,0.08)' : '#C9A96E', color: processing ? 'rgba(255,255,255,0.4)' : '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '14px', fontWeight: '700', cursor: processing ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background 0.2s' }}>
                      {processing ? (
                        <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '18px', height: '18px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#2C2C2C', borderRadius: '50%' }} /> Processing...</>
                      ) : (
                        <><FiGift size={16} /> Pay & Send — ₹{finalAmount?.toLocaleString()}</>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* RIGHT — live preview + order summary */}
          <div style={{ position: 'sticky', top: '90px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '24px' }}>
              <p style={{ margin: '0 0 16px', fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Live Preview</p>
              <GiftCardPreview large={false} />
            </div>
            <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px' }}>
              <h4 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '1rem', marginBottom: '16px' }}>Order Summary</h4>
              {[
                { label: 'Gift Card Value', value: `₹${finalAmount?.toLocaleString() || 0}` },
                { label: 'Design',         value: selectedDesign.name },
                { label: 'Occasion',       value: occasion },
                { label: 'Delivery',       value: 'Instant email' },
                ...(giftedListing ? [{ label: 'Experience', value: giftedListing.title }] : []),
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>{item.label}</span>
                  <span style={{ fontSize: '13px', color: '#E8D5B0', fontWeight: '500', textAlign: 'right', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.value}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '14px', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '700', color: '#FFFFFF', fontSize: '15px' }}>Total</span>
                <span style={{ fontWeight: '800', color: '#C9A96E', fontSize: '18px', fontFamily: 'Syne, sans-serif' }}>₹{finalAmount?.toLocaleString() || 0}</span>
              </div>
            </div>
            <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '20px', padding: '20px' }}>
              {['Instant email delivery', 'Secure Razorpay payment', 'Valid for 12 months'].map((perk, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: i < 2 ? '10px' : 0 }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FiCheck size={11} color="#2C2C2C" />
                  </div>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>{perk}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
