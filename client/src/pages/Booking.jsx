import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiCheck, FiMapPin, FiCalendar, FiUsers, FiShield, FiChevronLeft, FiChevronRight, FiMinus, FiPlus } from 'react-icons/fi';
import { bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STEPS = ['Dates & Guests', 'Your Details', 'Review & Pay'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ── CUSTOM CALENDAR ──────────────────────────────────────────
function Calendar({ checkIn, checkOut, onSelect, bookedDates = [] }) {
  const today = new Date(); today.setHours(0,0,0,0);
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [hoverDate, setHoverDate] = useState(null);

  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (y, m) => new Date(y, m, 1).getDay();

  const isBooked = (date) => bookedDates.some(range => {
    const s = new Date(range.startDate); s.setHours(0,0,0,0);
    const e = new Date(range.endDate); e.setHours(0,0,0,0);
    return date >= s && date <= e;
  });
  const isPast = (date) => date < today;
  const isCheckIn = (date) => checkIn && date.toDateString() === new Date(checkIn).toDateString();
  const isCheckOut = (date) => checkOut && date.toDateString() === new Date(checkOut).toDateString();
  const isInRange = (date) => {
    const end = checkOut || hoverDate;
    if (!checkIn || !end) return false;
    return date > new Date(checkIn) && date < new Date(end);
  };

  const handleDateClick = (date) => {
    if (isPast(date) || isBooked(date)) return;
    if (!checkIn || (checkIn && checkOut)) {
      onSelect({ checkIn: date, checkOut: null });
    } else {
      if (date <= new Date(checkIn)) { onSelect({ checkIn: date, checkOut: null }); return; }
      let hasConflict = false;
      const cur = new Date(checkIn);
      while (cur <= date) {
        if (isBooked(new Date(cur))) { hasConflict = true; break; }
        cur.setDate(cur.getDate() + 1);
      }
      if (hasConflict) {
        toast.error('Selected range includes unavailable dates');
        onSelect({ checkIn: date, checkOut: null });
      } else {
        onSelect({ checkIn: new Date(checkIn), checkOut: date });
      }
    }
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const cells = [];
  for (let i = 0; i < getFirstDay(year, month); i++) cells.push(null);
  for (let d = 1; d <= getDaysInMonth(year, month); d++) cells.push(new Date(year, month, d));

  return (
    <div style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={prevMonth}
          style={{ width: '32px', height: '32px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
          <FiChevronLeft size={14} />
        </motion.button>
        <span style={{ fontFamily: 'Syne, serif', fontWeight: '500', color: '#FFFFFF', fontSize: '16px' }}>
          {MONTHS[month]} {year}
        </span>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={nextMonth}
          style={{ width: '32px', height: '32px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
          <FiChevronRight size={14} />
        </motion.button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.4)', padding: '4px 0', textTransform: 'uppercase' }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
        {cells.map((date, i) => {
          if (!date) return <div key={`e-${i}`} />;
          const past = isPast(date), booked = isBooked(date);
          const start = isCheckIn(date), end = isCheckOut(date), inRange = isInRange(date);
          const disabled = past || booked;
          let bg = 'transparent', color = '#FFFFFF', borderRadius = '8px';
          if (disabled) color = 'rgba(255,255,255,0.2)';
          if (inRange) { bg = 'rgba(201,169,110,0.15)'; color = '#C9A96E'; borderRadius = '0'; }
          if (start || end) { bg = '#C9A96E'; color = '#2C2C2C'; borderRadius = start ? '8px 0 0 8px' : '0 8px 8px 0'; }
          if (start && end) borderRadius = '8px';
          if (booked) { bg = 'rgba(255,255,255,0.05)'; color = 'rgba(255,255,255,0.15)'; }
          return (
            <motion.div key={date.toISOString()} whileHover={!disabled ? { scale: 1.1 } : {}}
              onClick={() => handleDateClick(date)}
              onMouseEnter={() => !disabled && checkIn && !checkOut && setHoverDate(date)}
              onMouseLeave={() => setHoverDate(null)}
              style={{ height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: start || end ? '700' : '400', background: bg, color, borderRadius, cursor: disabled ? 'not-allowed' : 'pointer', transition: 'all 0.15s', textDecoration: booked ? 'line-through' : 'none' }}>
              {date.getDate()}
            </motion.div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: '16px', marginTop: '16px', flexWrap: 'wrap' }}>
        {[
          { color: '#C9A96E', label: 'Selected' },
          { color: 'rgba(201,169,110,0.3)', label: 'In range' },
          { color: 'rgba(255,255,255,0.05)', label: 'Unavailable' },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: item.color }} />
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN BOOKING PAGE ─────────────────────────────────────────
export default function Booking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const listing = location.state?.listing || {
    _id: '1', title: 'Cliffside Villa with Infinity Pool', type: 'Stay',
    city: 'Santorini', country: 'Greece', price: 12500, priceUnit: 'night',
    images: ['https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600'],
    bookedDates: [], maxGuests: 6,
  };

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  const [checkIn, setCheckIn] = useState(location.state?.checkIn ? new Date(location.state.checkIn) : null);
  const [checkOut, setCheckOut] = useState(location.state?.checkOut ? new Date(location.state.checkOut) : null);
  const [guests, setGuests] = useState(location.state?.guests || 1);

  const [form, setForm] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: user?.phone || '',
    specialRequests: '',
  });

  // ── SMART PRICE CALCULATION ──────────────────────────────────
  const nights = checkIn && checkOut
    ? Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))
    : 1;

  const isNightBased  = ['night', 'day'].includes(listing.priceUnit);
  const isPersonBased = ['person', 'session'].includes(listing.priceUnit);
  const isPackage     = listing.priceUnit === 'package';

  // Only multiply by nights if night/day based
  // Only multiply by guests if person/session based
  const baseUnits = isNightBased ? nights : 1;
  const baseCost  = listing.price * baseUnits * (isPersonBased ? guests : 1);
  const serviceFee = Math.round(baseCost * 0.12);
  const taxes      = Math.round(baseCost * 0.08);
  const total      = baseCost + serviceFee + taxes;

  // Human-readable label for the price breakdown
  const priceLabel = isNightBased
    ? `₹${listing.price?.toLocaleString()} × ${nights} ${listing.priceUnit}${nights > 1 ? 's' : ''}`
    : isPersonBased
    ? `₹${listing.price?.toLocaleString()} × ${guests} ${listing.priceUnit}${guests > 1 ? 's' : ''}`
    : isPackage
    ? `₹${listing.price?.toLocaleString()} (package — fixed price)`
    : `₹${listing.price?.toLocaleString()} (fixed)`;

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const handleDateSelect = ({ checkIn: ci, checkOut: co }) => {
    setCheckIn(ci); setCheckOut(co);
  };

  const handlePayment = async () => {
    if (!checkIn || !checkOut) return toast.error('Please select dates first');
    setLoading(true);
    try {
      const orderRes = await fetch('http://localhost:5000/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('odyssey_token')}`,
        },
        body: JSON.stringify({ amount: total, receipt: `booking_${Date.now()}` }),
      });
      const orderData = await orderRes.json();
      if (!orderData.success) throw new Error(orderData.message);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount: orderData.order.amount,
        currency: 'INR',
        name: 'Odyssey',
        description: listing.title,
        order_id: orderData.order.id,
        prefill: { name: `${form.firstName} ${form.lastName}`, email: form.email, contact: form.phone },
        theme: { color: '#C9A96E' },
        handler: async (response) => {
          try {
            await fetch('http://localhost:5000/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('odyssey_token')}` },
              body: JSON.stringify(response),
            });
            await bookingAPI.create({
              listing: listing._id, checkIn: checkIn.toISOString(), checkOut: checkOut.toISOString(),
              guests, totalPrice: total,
              costBreakdown: { basePrice: listing.price, nights, serviceFee, taxes, total },
              specialRequests: form.specialRequests,
              timeSlot: location.state?.timeSlot || null,       // ADD THIS
              bookingMode: listing.bookingMode || 'dates',       // ADD THIS
            });
            setPaymentDone(true); setStep(2);
            toast.success('Booking confirmed! 🎉');
          } catch (err) { toast.error('Booking failed: ' + err.message); }
        },
        modal: { ondismiss: () => setLoading(false) },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options); rzp.open();
      } else {
        // Dev mode — skip Razorpay
        await bookingAPI.create({
          listing: listing._id, checkIn: checkIn.toISOString(), checkOut: checkOut.toISOString(),
          guests, totalPrice: total,
          costBreakdown: { basePrice: listing.price, nights, serviceFee, taxes, total },
          specialRequests: form.specialRequests,
        });
        setPaymentDone(true); setStep(2);
        toast.success('Booking confirmed! 🎉');
      }
    } catch (err) {
      toast.error('Payment failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── SUCCESS SCREEN ────────────────────────────────────────
  if (paymentDone) {
    return (
      <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', maxWidth: '500px', padding: '2rem', width: '100%' }}>
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5 }}
            style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(106,154,106,0.25)', border: '1px solid rgba(106,154,106,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <FiCheck style={{ color: '#8BCF8B', fontSize: '2rem' }} />
          </motion.div>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '2.2rem', marginBottom: '8px' }}>Booking Confirmed!</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px', lineHeight: 1.7, marginBottom: '2rem' }}>
            Your booking for <strong style={{ color: '#FFFFFF' }}>{listing.title}</strong> has been confirmed.
            Confirmation sent to <strong style={{ color: '#C9A96E' }}>{form.email}</strong>.
          </p>
          <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '20px', padding: '24px', marginBottom: '2rem', textAlign: 'left' }}>
            <img src={listing.images?.[0]} alt="" style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '12px', marginBottom: '16px' }}
              onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600'; }} />
            <h3 style={{ margin: '0 0 12px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500' }}>{listing.title}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { icon: <FiMapPin size={13} />, text: `${listing.city}, ${listing.country}` },
                { icon: <FiCalendar size={13} />, text: `${formatDate(checkIn)} → ${formatDate(checkOut)}` },
                { icon: <FiUsers size={13} />, text: `${guests} guest${guests > 1 ? 's' : ''}` },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>
                  {item.icon} {item.text}
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '16px', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif', fontSize: '1.25rem' }}>₹{total.toLocaleString()}</span>
              <span style={{ fontSize: '12px', background: 'rgba(106,154,106,0.2)', color: '#8BCF8B', padding: '4px 12px', borderRadius: '100px', fontWeight: '600' }}>✅ Confirmed</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/trips')}
              style={{ background: '#C9A96E', color: '#2C2C2C', border: 'none', padding: '14px 28px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
              View My Trips
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
              style={{ background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', padding: '14px 28px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)' }}>
              Explore More
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '70px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem' }}>

        <motion.button whileHover={{ x: -4 }} onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '100px', padding: '8px 16px', cursor: 'pointer', color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', marginBottom: '1.5rem', transition: 'all 0.2s' }}>
          <FiArrowLeft /> Back to listing
        </motion.button>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2.5rem' }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <motion.div animate={{ background: i < step ? '#8BCF8B' : i === step ? '#C9A96E' : 'rgba(255,255,255,0.15)' }}
                  style={{ width: '36px', height: '36px', borderRadius: '50%', color: i <= step ? '#2C2C2C' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', transition: 'background 0.3s' }}>
                  {i < step ? <FiCheck size={16} /> : i + 1}
                </motion.div>
                <span style={{ fontSize: '11px', color: i === step ? '#FFFFFF' : 'rgba(255,255,255,0.4)', fontWeight: i === step ? '600' : '400', whiteSpace: 'nowrap' }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div style={{ width: '80px', height: '2px', background: i < step ? '#8BCF8B' : 'rgba(255,255,255,0.15)', margin: '0 8px 20px', transition: 'background 0.3s' }} />}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }}>

          {/* LEFT */}
          <AnimatePresence mode="wait">

            {/* STEP 0 — DATES */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                <h2 style={{ margin: '0 0 6px', fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '1.5rem' }}>Select Dates</h2>

                {/* Smart pricing notice for non-night listings */}
                {!isNightBased && (
                  <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>ℹ️</span>
                    <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
                      {isPackage
                        ? 'This is a package with a fixed price. Dates are for scheduling purposes only.'
                        : isPersonBased
                        ? `This is priced per ${listing.priceUnit}. Total will be calculated based on number of guests.`
                        : `This listing is priced per ${listing.priceUnit}.`}
                    </p>
                  </div>
                )}

                <p style={{ margin: '0 0 24px', color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
                  {checkIn && checkOut
                    ? `${formatDate(checkIn)} → ${formatDate(checkOut)}${isNightBased ? ` · ${nights} night${nights > 1 ? 's' : ''}` : ''}`
                    : checkIn ? 'Now select check-out date' : 'Click a date to start'}
                </p>

                <Calendar checkIn={checkIn} checkOut={checkOut} onSelect={handleDateSelect} bookedDates={listing.bookedDates || []} />

                <div style={{ marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 style={{ margin: '0 0 16px', fontFamily: 'Syne, serif', fontWeight: '500', color: '#FFFFFF', fontSize: '1.1rem' }}>Guests</h3>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '16px 20px' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: '600', color: '#FFFFFF', fontSize: '15px' }}>Number of Guests</p>
                      <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>Max {listing.maxGuests} guests{isPersonBased ? ` · price multiplies per person` : ''}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setGuests(g => Math.max(1, g - 1))}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                        <FiMinus size={14} />
                      </motion.button>
                      <span style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', minWidth: '24px', textAlign: 'center' }}>{guests}</span>
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setGuests(g => Math.min(listing.maxGuests || 10, g + 1))}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                        <FiPlus size={14} />
                      </motion.button>
                    </div>
                  </div>
                </div>

                <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }}
                  onClick={() => { if (!checkIn || !checkOut) return toast.error('Please select check-in and check-out dates'); setStep(1); }}
                  style={{ width: '100%', padding: '16px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginTop: '24px', transition: 'background 0.2s' }}>
                  Continue →
                </motion.button>
              </motion.div>
            )}

            {/* STEP 1 — YOUR DETAILS */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                <h2 style={{ margin: '0 0 1.5rem', fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '1.5rem' }}>Your Details</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  {[
                    { label: 'First Name', key: 'firstName', placeholder: 'Rishit', type: 'text' },
                    { label: 'Last Name', key: 'lastName', placeholder: 'Singh', type: 'text' },
                    { label: 'Email', key: 'email', placeholder: 'you@email.com', type: 'email' },
                    { label: 'Phone', key: 'phone', placeholder: '+91 98765 43210', type: 'tel' },
                  ].map(field => (
                    <div key={field.key}>
                      <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                      <input type={field.type} placeholder={field.placeholder} value={form[field.key]}
                        onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                        style={{ width: '100%', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', background: 'rgba(255,255,255,0.08)', transition: 'border 0.2s' }}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                    Special Requests <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: '400', textTransform: 'none' }}>(optional)</span>
                  </label>
                  <textarea placeholder="Dietary requirements, accessibility needs, special occasions..." value={form.specialRequests}
                    onChange={e => setForm(p => ({ ...p, specialRequests: e.target.value }))} rows={3}
                    style={{ width: '100%', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', resize: 'vertical', background: 'rgba(255,255,255,0.08)', transition: 'border 0.2s' }}
                    onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setStep(0)}
                    style={{ flex: 1, padding: '14px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                    ← Back
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }}
                    onClick={() => { if (!form.firstName || !form.email || !form.phone) return toast.error('Please fill required fields'); setStep(2); }}
                    style={{ flex: 2, padding: '14px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                    Review Booking →
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* STEP 2 — REVIEW & PAY */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                <h2 style={{ margin: '0 0 1.5rem', fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '1.5rem' }}>Review & Pay</h2>

                {/* Trip summary */}
                <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0, fontFamily: 'Syne, serif', fontWeight: '500', color: '#FFFFFF', fontSize: '15px' }}>Trip Summary</h3>
                    <motion.button whileHover={{ scale: 1.04 }} onClick={() => setStep(0)} style={{ background: 'none', border: 'none', color: '#C9A96E', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif' }}>Edit dates</motion.button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {[
                      { label: 'Check-in', value: formatDate(checkIn) },
                      { label: 'Check-out', value: formatDate(checkOut) },
                      { label: isNightBased ? 'Nights' : 'Duration', value: isNightBased ? nights : `${nights} day${nights > 1 ? 's' : ''}` },
                      { label: 'Guests', value: guests },
                    ].map((item, i) => (
                      <div key={i}>
                        <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>{item.label}</p>
                        <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guest details */}
                <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0, fontFamily: 'Syne, serif', fontWeight: '500', color: '#FFFFFF', fontSize: '15px' }}>Guest Details</h3>
                    <motion.button whileHover={{ scale: 1.04 }} onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: '#C9A96E', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif' }}>Edit</motion.button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { label: 'Name', value: `${form.firstName} ${form.lastName}` },
                      { label: 'Email', value: form.email },
                      { label: 'Phone', value: form.phone },
                    ].map((item, i) => (
                      <div key={i}>
                        <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>{item.label}</p>
                        <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '500' }}>{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Policies */}
                <div style={{ marginBottom: '24px' }}>
                  {[
                   
                    { icon: '🛡️', title: 'Odyssey guarantee', desc: 'Your payment is secure and protected' },
                  ].map((policy, i) => (
                    <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                      <span style={{ fontSize: '1.25rem' }}>{policy.icon}</span>
                      <div>
                        <p style={{ margin: 0, fontWeight: '600', color: '#FFFFFF', fontSize: '14px' }}>{policy.title}</p>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>{policy.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setStep(1)}
                    style={{ flex: 1, padding: '14px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                    ← Back
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handlePayment} disabled={loading}
                    style={{ flex: 2, padding: '14px', background: loading ? 'rgba(255,255,255,0.08)' : '#C9A96E', color: loading ? 'rgba(255,255,255,0.4)' : '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background 0.2s' }}>
                    {loading
                      ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '18px', height: '18px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#2C2C2C', borderRadius: '50%' }} />
                      : <><FiShield size={16} /> Pay ₹{total.toLocaleString()} Securely</>}
                  </motion.button>
                </div>
                <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '12px', marginTop: '10px' }}>Powered by Razorpay · 256-bit SSL encryption</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* RIGHT — Order Summary */}
          <div style={{ position: 'sticky', top: '100px' }}>
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.3)' }}>
              <img src={listing.images?.[0]} alt="" style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600'; }} />
              <div style={{ padding: '20px' }}>
                <span style={{ fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', color: '#C9A96E', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.25)', padding: '3px 10px', borderRadius: '100px', display: 'inline-block', marginBottom: '8px', letterSpacing: '0.5px' }}>
                  {listing.type}
                </span>
                <h3 style={{ margin: '0 0 6px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500', fontSize: '15px', lineHeight: 1.3 }}>{listing.title}</h3>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
                  <FiMapPin size={11} /> {listing.city}, {listing.country}
                </div>

                {/* Pricing info box */}
                <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px', marginBottom: '16px' }}>
                  {checkIn && checkOut ? (
                    <>
                      {[
                        { label: 'Check-in', value: formatDate(checkIn) },
                        { label: 'Check-out', value: formatDate(checkOut) },
                        { label: 'Guests', value: guests },
                      ].map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: i < 2 ? '6px' : 0 }}>
                          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{item.label}</span>
                          <span style={{ fontSize: '12px', color: '#FFFFFF', fontWeight: '600' }}>{item.value}</span>
                        </div>
                      ))}
                    </>
                  ) : <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>🗓️ Select dates to see price</p>}
                </div>

                {/* Price breakdown — uses smart labels */}
                {checkIn && checkOut && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
                    {[
                      { label: priceLabel, value: baseCost },
                      { label: 'Service fee (12%)', value: serviceFee },
                      { label: 'Taxes (8%)', value: taxes },
                    ].map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.4 }}>{item.label}</span>
                        <span style={{ fontSize: '13px', color: '#FFFFFF', fontWeight: '600' }}>₹{item.value.toLocaleString()}</span>
                      </div>
                    ))}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '15px', fontWeight: '700', color: '#FFFFFF' }}>Total</span>
                      <span style={{ fontSize: '15px', fontWeight: '700', color: '#C9A96E' }}>₹{total.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {['🛡️ Secure Razorpay payment'].map((t, i) => (
                    <p key={i} style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{t}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
