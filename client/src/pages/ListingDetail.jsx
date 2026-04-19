import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMapPin, FiStar, FiX, FiUsers, FiArrowLeft, FiHeart,
  FiCheck, FiChevronLeft, FiChevronRight, FiCalendar,
  FiShield, FiShare2, FiMinus, FiPlus, FiSend, FiTrash2
} from 'react-icons/fi';
import { listingAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoginPrompt from '../components/LoginPrompt';
import toast from 'react-hot-toast';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const TIME_SLOTS = ['Morning (9:00 AM)', 'Afternoon (2:00 PM)', 'Evening (6:00 PM)'];

// ── Determine booking mode from listing type/priceUnit ────────
function getBookingMode(listing) {
  if (!listing) return 'dates';
  const unit = listing.priceUnit?.toLowerCase();
  const type = listing.type?.toLowerCase();
  if (['night', 'day'].includes(unit)) return 'dates';
  if (unit === 'package' || type === 'package') return 'package';
  if (['person', 'session'].includes(unit) || type === 'experience' || type === 'service') return 'timeslot';
  return 'dates';
}

// Parse package duration from listing.duration string e.g. "5 days", "3 nights", "7 Days"
function parsePackageDays(durationStr) {
  if (!durationStr) return 1;
  const match = durationStr.match(/(\d+)/);
  return match ? parseInt(match[1]) : 1;
}

// ── MINI CALENDAR ─────────────────────────────────────────────
function MiniCalendar({ checkIn, checkOut, onSelect, bookedDates = [], mode = 'dates', packageDays = 1 }) {
  const today = new Date(); today.setHours(0,0,0,0);
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [hover, setHover] = useState(null);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1))];

  const isBooked = d => bookedDates.some(r => {
    const s = new Date(r.startDate); s.setHours(0,0,0,0);
    const e = new Date(r.endDate);   e.setHours(0,0,0,0);
    return d >= s && d <= e;
  });
  const isPast  = d => d < today;
  const isStart = d => checkIn  && d.toDateString() === new Date(checkIn).toDateString();
  const isEnd   = d => checkOut && d.toDateString() === new Date(checkOut).toDateString();
  const inRange = d => {
    const end = checkOut || hover;
    if (!checkIn || !end) return false;
    return d > new Date(checkIn) && d < new Date(end);
  };

  const handleClick = d => {
    if (isPast(d) || isBooked(d)) return;

    if (mode === 'timeslot') {
      // Single date only
      onSelect({ checkIn: d, checkOut: d });
      return;
    }

    if (mode === 'package') {
      // Auto-calculate checkout = checkIn + packageDays
      const co = new Date(d);
      co.setDate(co.getDate() + packageDays - 1);
      onSelect({ checkIn: d, checkOut: co });
      return;
    }

    // Normal date range
    if (!checkIn || (checkIn && checkOut)) {
      onSelect({ checkIn: d, checkOut: null });
    } else {
      if (d <= new Date(checkIn)) { onSelect({ checkIn: d, checkOut: null }); return; }
      let conflict = false;
      const cur = new Date(checkIn);
      while (cur <= d) {
        if (isBooked(new Date(cur))) { conflict = true; break; }
        cur.setDate(cur.getDate() + 1);
      }
      if (conflict) { toast.error('Range includes unavailable dates'); onSelect({ checkIn: d, checkOut: null }); }
      else onSelect({ checkIn: new Date(checkIn), checkOut: d });
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setViewDate(new Date(year, month - 1, 1))}
          style={{ width: '28px', height: '28px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
          <FiChevronLeft size={12} />
        </motion.button>
        <span style={{ fontFamily: 'Syne, serif', fontSize: '14px', fontWeight: '500', color: '#FFFFFF' }}>
          {MONTHS[month]} {year}
        </span>
        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setViewDate(new Date(year, month + 1, 1))}
          style={{ width: '28px', height: '28px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
          <FiChevronRight size={12} />
        </motion.button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px', marginBottom: '6px' }}>
        {DAYS.map(d => <div key={d} style={{ textAlign: 'center', fontSize: '10px', fontWeight: '600', color: '#C9A96E', padding: '3px 0' }}>{d}</div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px' }}>
        {cells.map((date, i) => {
          if (!date) return <div key={`e-${i}`} />;
          const past = isPast(date), booked = isBooked(date);
          const start = isStart(date), end = isEnd(date), range = inRange(date);
          const disabled = past || booked;
          let bg = 'transparent', color = '#FFFFFF', br = '6px';
          if (disabled) { color = 'rgba(255,255,255,0.2)'; }
          if (range) { bg = 'rgba(201,169,110,0.15)'; color = '#C9A96E'; br = '0'; }
          if (start || end) { bg = '#C9A96E'; color = '#2C2C2C'; br = start && !end ? '6px 0 0 6px' : '0 6px 6px 0'; }
          if (start && end) br = '6px';
          if (booked) { bg = 'rgba(255,255,255,0.04)'; color = 'rgba(255,255,255,0.15)'; }
          return (
            <motion.div key={date.toISOString()}
              whileHover={!disabled ? { scale: 1.15 } : {}}
              onClick={() => handleClick(date)}
              onMouseEnter={() => !disabled && mode === 'dates' && checkIn && !checkOut && setHover(date)}
              onMouseLeave={() => setHover(null)}
              style={{ height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: start || end ? '700' : '400', background: bg, color, borderRadius: br, cursor: disabled ? 'not-allowed' : 'pointer', transition: 'all 0.1s', textDecoration: booked ? 'line-through' : 'none' }}>
              {date.getDate()}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ── STAR RATING INPUT ─────────────────────────────────────────
function StarRatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map(star => (
        <motion.button key={star}
          whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: star <= (hover || value) ? '#C9A96E' : 'rgba(255,255,255,0.2)', transition: 'color 0.15s', padding: '2px' }}>
          ★
        </motion.button>
      ))}
    </div>
  );
}

// ── CONNECTED TOOLS ───────────────────────────────────────────
function ConnectedTools({ listing }) {
  const navigate = useNavigate();
  const tools = [
    {
      icon: '🌤️', label: 'Weather Guide',
      desc: listing?.city ? `Best time to visit ${listing.city}` : 'Weather at destination',
      to: `/weather?city=${listing?.city?.toLowerCase().replace(/\s+/g, '-') || ''}`,
    },
    {
      icon: '🧳', label: 'Pack for this Trip',
      desc: 'Auto checklist for your destination',
      to: `/checklist?destination=${encodeURIComponent(listing?.city || '')}`,
    },
    {
      icon: '💰', label: 'Cost Calculator',
      desc: 'Plan your full trip budget',
      to: `/calculator?listingId=${listing?._id}&listingTitle=${encodeURIComponent(listing?.title || '')}&listingPrice=${listing?.price || 0}&priceUnit=${listing?.priceUnit || 'night'}`,
    },
    {
      icon: '⚖️', label: 'Compare Listings',
      desc: 'See how this compares',
      action: () => navigate('/compare', { state: { listings: [listing], singleListing: true } }),
    },
  ];
  return (
    <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '1rem' }}>Plan Your Trip</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px' }}>
        {tools.map((tool, i) => (
          <motion.div key={i}
            whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }} whileTap={{ scale: 0.97 }}
            onClick={() => tool.action ? tool.action() : navigate(tool.to)}
            style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '14px', cursor: 'pointer', transition: 'all 0.2s' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '6px' }}>{tool.icon}</div>
            <p style={{ margin: '0 0 3px', fontSize: '12px', fontWeight: '600', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif' }}>{tool.label}</p>
            <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.5)', lineHeight: '1.4' }}>{tool.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── WISHLIST PICKER ───────────────────────────────────────────
function WishlistPicker({ show, onClose, listing, onSaved }) {
  const [wishlists, setWishlists] = useState([]);
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);
  const STORAGE_KEY = 'odyssey_wishlists';

  useEffect(() => {
    if (!show) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    try { setWishlists(saved ? JSON.parse(saved) : []); } catch { setWishlists([]); }
    setCreating(false); setNewListName('');
  }, [show]);

  if (!show || !listing) return null;

  const saveToList = (listId) => {
    const updated = wishlists.map(w => {
      if (w.id !== listId) return w;
      const alreadyIn = w.items.some(i => (i._id || i.id) === listing._id);
      if (alreadyIn) return w;
      return { ...w, items: [...w.items, listing] };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    onSaved(); onClose(); toast.success('Saved to wishlist!');
  };

  const createAndSave = () => {
    if (!newListName.trim()) return;
    const newList = { id: Date.now().toString(), name: newListName.trim(), mood: 'solo', coverImg: listing.images?.[0] || '', items: [listing], createdAt: new Date().toISOString() };
    const updated = [...wishlists, newList];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    onSaved(); onClose(); toast.success(`Saved to "${newList.name}"!`);
  };

  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
            style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)' }} />
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 8 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{ position: 'fixed', top: '10%', left: '34%', transform: 'translate(-50%,-50%)', zIndex: 201, background: 'rgba(15,12,8,0.92)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '28px', width: 'calc(100% - 3rem)', maxWidth: '420px', boxShadow: '0 32px 80px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '85vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.3rem', color: '#FFFFFF' }}>Save to wishlist</h3>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onClose}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                <FiX size={16} />
              </motion.button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '10px 14px' }}>
              <img src={listing.images?.[0]} alt={listing.title} style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=100'; }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{listing.title}</p>
                <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>{listing.city}, {listing.country}</p>
              </div>
            </div>
            <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px' }}>
              {wishlists.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: 'rgba(255,255,255,0.35)', fontSize: '14px' }}>No wishlists yet — create one below!</div>
              ) : wishlists.map(w => {
                const alreadyIn = w.items.some(i => (i._id || i.id) === listing._id);
                return (
                  <motion.div key={w.id} whileHover={!alreadyIn ? { background: 'rgba(255,255,255,0.1)' } : {}} whileTap={!alreadyIn ? { scale: 0.98 } : {}}
                    onClick={() => !alreadyIn && saveToList(w.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', background: alreadyIn ? 'rgba(201,169,110,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${alreadyIn ? 'rgba(201,169,110,0.4)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '14px', cursor: alreadyIn ? 'default' : 'pointer', transition: 'all 0.15s' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{w.name}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{w.items.length} saved</p>
                    </div>
                    {alreadyIn ? (
                      <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiCheck size={12} color="#2C2C2C" /></div>
                    ) : (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiPlus size={13} color="rgba(255,255,255,0.6)" /></div>
                    )}
                  </motion.div>
                );
              })}
            </div>
            {creating ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input autoFocus type="text" placeholder="New wishlist name..." value={newListName} onChange={e => setNewListName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') createAndSave(); if (e.key === 'Escape') setCreating(false); }}
                  style={{ flex: 1, padding: '11px 14px', border: '1.5px solid rgba(201,169,110,0.6)', borderRadius: '12px', fontSize: '14px', outline: 'none', color: '#FFFFFF', background: 'rgba(255,255,255,0.08)', fontFamily: 'DM Sans, sans-serif' }} />
                <motion.button whileHover={{ scale: 1.05 }} onClick={createAndSave}
                  style={{ padding: '11px 18px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif' }}>Save</motion.button>
                <motion.button whileHover={{ scale: 1.05 }} onClick={() => { setCreating(false); setNewListName(''); }}
                  style={{ padding: '11px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiX size={14} />
                </motion.button>
              </div>
            ) : (
              <motion.button whileHover={{ background: 'rgba(201,169,110,0.1)', borderColor: '#C9A96E', color: '#C9A96E' }} whileTap={{ scale: 0.98 }} onClick={() => setCreating(true)}
                style={{ width: '100%', padding: '13px', background: 'transparent', border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '14px', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
                <FiPlus size={14} /> Create new wishlist
              </motion.button>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── LIGHTBOX ──────────────────────────────────────────────────
function Lightbox({ images, startIndex, onClose }) {
  const [current, setCurrent] = useState(startIndex);
  useEffect(() => {
    const handleKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setCurrent(p => (p + 1) % images.length);
      if (e.key === 'ArrowLeft')  setCurrent(p => (p - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', handleKey); document.body.style.overflow = ''; };
  }, []);

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
        onClick={onClose}>
        <motion.button whileHover={{ scale: 1.1 }} onClick={onClose}
          style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', zIndex: 10 }}>
          <FiX size={20} />
        </motion.button>
        <div style={{ position: 'absolute', top: '24px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)', padding: '6px 18px', borderRadius: '100px', color: '#FFFFFF', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', zIndex: 10 }}>
          {current + 1} / {images.length}
        </div>
        <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 80px 140px' }} onClick={e => e.stopPropagation()}>
          <AnimatePresence mode="wait">
            <motion.img key={current} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}
              src={images[current]} alt={`Photo ${current + 1}`}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '12px', boxShadow: '0 32px 80px rgba(0,0,0,0.6)', userSelect: 'none' }} />
          </AnimatePresence>
          {images.length > 1 && <>
            <motion.button whileHover={{ scale: 1.1 }} onClick={() => setCurrent(p => (p - 1 + images.length) % images.length)}
              style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', width: '48px', height: '48px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
              <FiChevronLeft size={22} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} onClick={() => setCurrent(p => (p + 1) % images.length)}
              style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', width: '48px', height: '48px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
              <FiChevronRight size={22} />
            </motion.button>
          </>}
        </div>
        <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', padding: '8px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', maxWidth: '90vw', overflowX: 'auto' }}>
          {images.map((img, i) => (
            <motion.div key={i} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={() => setCurrent(i)}
              style={{ width: '64px', height: '48px', borderRadius: '8px', overflow: 'hidden', cursor: 'pointer', flexShrink: 0, border: `2px solid ${i === current ? '#C9A96E' : 'rgba(255,255,255,0.2)'}`, opacity: i === current ? 1 : 0.6 }}>
              <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────
export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing,           setListing]           = useState(null);
  const [loading,           setLoading]            = useState(true);
  const [wishlisted,        setWishlisted]         = useState(false);
  const [showLoginPrompt,   setShowLoginPrompt]    = useState(false);
  const [showWishlistPicker,setShowWishlistPicker] = useState(false);
  const [checkIn,           setCheckIn]            = useState(null);
  const [checkOut,          setCheckOut]           = useState(null);
  const [guests,            setGuests]             = useState(1);
  const [selectedTimeSlot,  setSelectedTimeSlot]   = useState('');
  const [lightboxOpen,      setLightboxOpen]       = useState(false);
  const [lightboxIndex,     setLightboxIndex]      = useState(0);

  // Reviews
  const [reviews,       setReviews]       = useState([]);
  const [reviewRating,  setReviewRating]  = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [loadingReviews,   setLoadingReviews]   = useState(false);

  // ── Fetch listing ────────────────────────────────────────
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res  = await listingAPI.getOne(id);
        const data = res.data?.listing || res.data;
        setListing(data);
      } catch {
        toast.error('Could not load listing');
        navigate('/explore');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  // ── Fetch reviews ────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    const fetchReviews = async () => {
      try {
        setLoadingReviews(true);
        const res = await reviewAPI.getForListing(id);
        setReviews(res.data?.reviews || []);
      } catch {}
      finally { setLoadingReviews(false); }
    };
    fetchReviews();
  }, [id]);

  // ── Check if wishlisted ──────────────────────────────────
  useEffect(() => {
    if (!listing) return;
    const saved = localStorage.getItem('odyssey_wishlists');
    if (!saved) return;
    try {
      const wls = JSON.parse(saved);
      setWishlisted(wls.some(w => w.items.some(i => (i._id || i.id) === listing._id)));
    } catch {}
  }, [listing]);

  // ── Booking mode ─────────────────────────────────────────
  const bookingMode  = getBookingMode(listing);
  const packageDays  = parsePackageDays(listing?.duration);
  const isPersonBased = ['person', 'session'].includes(listing?.priceUnit);

  // ── Price calculations ───────────────────────────────────
  const nights = checkIn && checkOut
    ? Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)))
    : bookingMode === 'package' ? packageDays : 1;

  const isNightBased = ['night', 'day'].includes(listing?.priceUnit);
  const baseUnits    = isNightBased ? nights : 1;
  const baseCost     = (listing?.price || 0) * baseUnits * (isPersonBased ? guests : 1);
  const serviceFee   = Math.round(baseCost * 0.12);
  const taxes        = Math.round(baseCost * 0.08);
  const total        = baseCost + serviceFee + taxes;

  const formatDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

  // Price label
  const priceLabel = isNightBased
    ? `₹${listing?.price?.toLocaleString()} × ${nights} night${nights > 1 ? 's' : ''}`
    : isPersonBased
    ? `₹${listing?.price?.toLocaleString()} × ${guests} person${guests > 1 ? 's' : ''}`
    : listing?.priceUnit === 'package'
    ? `₹${listing?.price?.toLocaleString()} (fixed package)`
    : `₹${listing?.price?.toLocaleString()} (fixed)`;

  // ── Book handler ─────────────────────────────────────────
  const handleBook = () => {
    if (!user) { setShowLoginPrompt(true); return; }
    if (bookingMode === 'timeslot') {
      if (!checkIn) { toast.error('Please select a date'); return; }
      if (!selectedTimeSlot) { toast.error('Please select a time slot'); return; }
    } else {
      if (!checkIn || !checkOut) { toast.error('Please select dates first'); return; }
    }
    navigate('/booking', {
      state: {
        listing: {
          _id: listing._id, title: listing.title, type: listing.type,
          city: listing.city, country: listing.country,
          price: listing.price, priceUnit: listing.priceUnit,
          images: listing.images, maxGuests: listing.maxGuests,
          bookedDates: listing.bookedDates || [],
          duration: listing.duration,
        },
        checkIn:  checkIn?.toISOString(),
        checkOut: checkOut?.toISOString() || checkIn?.toISOString(),
        guests,
        timeSlot:    selectedTimeSlot || null,
        bookingMode,
        packageDays: bookingMode === 'package' ? packageDays : null,
      }
    });
  };

  // ── Wishlist toggle ──────────────────────────────────────
  const toggleWishlist = () => {
    if (!user) { setShowLoginPrompt(true); return; }
    if (wishlisted) {
      const saved = localStorage.getItem('odyssey_wishlists');
      let wls = [];
      try { wls = saved ? JSON.parse(saved) : []; } catch {}
      const updated = wls.map(w => ({ ...w, items: w.items.filter(i => (i._id || i.id) !== listing._id) }));
      localStorage.setItem('odyssey_wishlists', JSON.stringify(updated));
      setWishlisted(false);
      toast.success('Removed from wishlist');
    } else {
      setShowWishlistPicker(true);
    }
  };

  // ── Submit review ────────────────────────────────────────
  const handleSubmitReview = async () => {
    if (!user) { setShowLoginPrompt(true); return; }
    if (reviewRating === 0) { toast.error('Please select a star rating'); return; }
    if (!reviewComment.trim()) { toast.error('Please write a review'); return; }
    if (reviewComment.trim().length < 10) { toast.error('Review must be at least 10 characters'); return; }

    setSubmittingReview(true);
    try {
      const res = await reviewAPI.create({ listing: id, rating: reviewRating, comment: reviewComment.trim() });
      setReviews(prev => [res.data.review, ...prev]);
      setReviewRating(0);
      setReviewComment('');
      toast.success('Review submitted! ⭐');
      // Refresh listing to get updated rating
      const updatedListing = await listingAPI.getOne(id);
      setListing(updatedListing.data?.listing || updatedListing.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewAPI.delete(reviewId);
      setReviews(prev => prev.filter(r => r._id !== reviewId));
      toast.success('Review deleted');
    } catch {
      toast.error('Could not delete review');
    }
  };

  // ── Check if user already reviewed ───────────────────────
  const userHasReviewed = user && reviews.some(r => (r.user?._id || r.user) === user._id);

  if (loading) return (
    <div style={{ minHeight: '100vh', paddingTop: '70px', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        <div style={{ height: '460px', borderRadius: '24px', background: 'rgba(255,255,255,0.07)', marginBottom: '2rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '3rem' }}>
          <div>{[200, 120, 160, 100].map((h, i) => <div key={i} style={{ height: `${h}px`, background: 'rgba(255,255,255,0.06)', borderRadius: '12px', marginBottom: '16px' }} />)}</div>
          <div style={{ height: '400px', background: 'rgba(255,255,255,0.07)', borderRadius: '24px' }} />
        </div>
      </div>
    </div>
  );

  if (!listing) return null;

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '70px' }}>

      {/* ── TOP BAR ── */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 2rem 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <motion.button whileHover={{ x: -4 }} onClick={() => navigate(-1)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', padding: '8px 16px', cursor: 'pointer', color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans, sans-serif' }}>
            <FiArrowLeft /> Back
          </motion.button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => navigator.share?.({ title: listing.title, url: window.location.href })}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: '100px', cursor: 'pointer', color: '#FFFFFF', fontSize: '13px', fontFamily: 'DM Sans, sans-serif' }}>
              <FiShare2 size={13} /> Share
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleWishlist}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: wishlisted ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: `1px solid ${wishlisted ? 'rgba(201,169,110,0.5)' : 'rgba(255,255,255,0.2)'}`, padding: '8px 14px', borderRadius: '100px', cursor: 'pointer', color: wishlisted ? '#C9A96E' : '#FFFFFF', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
              <FiHeart size={13} fill={wishlisted ? '#C9A96E' : 'none'} /> {wishlisted ? 'Saved' : 'Save'}
            </motion.button>
          </div>
        </div>
      </div>

      {/* ── IMAGE GALLERY ── */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', marginBottom: '2.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '8px', height: '460px', borderRadius: '24px', overflow: 'hidden' }}>
          <div style={{ gridRow: '1 / 3', position: 'relative', overflow: 'hidden', cursor: 'pointer' }} onClick={() => { setLightboxIndex(0); setLightboxOpen(true); }}>
            <motion.img whileHover={{ scale: 1.03 }} transition={{ duration: 0.4 }}
              src={listing.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=1200'}
              alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {[1, 2, 3].map(idx => (
            <div key={idx} style={{ position: 'relative', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', cursor: 'pointer' }} onClick={() => { setLightboxIndex(idx); setLightboxOpen(true); }}>
              {listing.images?.[idx]
                ? <motion.img whileHover={{ scale: 1.06 }} transition={{ duration: 0.4 }} src={listing.images[idx]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.05)' }} />}
              {idx === 3 && listing.images?.length > 4 && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <span style={{ color: '#FFFFFF', fontSize: '1.5rem', fontWeight: '700', fontFamily: 'Syne, serif' }}>+{listing.images.length - 4}</span>
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', marginTop: '4px' }}>more photos</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── MAIN GRID ── */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem 4rem', display: 'grid', gridTemplateColumns: '1fr 360px', gap: '3rem', alignItems: 'start' }}>

        {/* LEFT */}
        <div>
          {/* Title & meta */}
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <span style={{ background: 'rgba(201,169,110,0.2)', color: '#C9A96E', border: '1px solid rgba(201,169,110,0.3)', padding: '4px 14px', borderRadius: '100px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}>{listing.type}</span>
              {listing.featured && <span style={{ background: '#C9A96E', color: '#2C2C2C', padding: '4px 14px', borderRadius: '100px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>⭐ Featured</span>}
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '12px', lineHeight: 1.2 }}>{listing.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiStar style={{ color: '#C9A96E' }} />
                <span style={{ fontWeight: '600', color: '#FFFFFF', fontSize: '14px' }}>{listing.rating || 0}</span>
                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>({listing.reviewCount || reviews.length} reviews)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'rgba(255,255,255,0.6)' }}>
                <FiMapPin size={13} /><span style={{ fontSize: '14px' }}>{listing.city}, {listing.country}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'rgba(255,255,255,0.6)' }}>
                <FiUsers size={13} /><span style={{ fontSize: '14px' }}>Up to {listing.maxGuests} guests</span>
              </div>
              {listing.duration && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'rgba(255,255,255,0.6)' }}>
                  <FiCalendar size={13} /><span style={{ fontSize: '14px' }}>{listing.duration}</span>
                </div>
              )}
            </div>
          </div>

          {/* Host */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.3rem', fontWeight: '700', fontFamily: 'Syne, serif', flexShrink: 0 }}>
              {listing.host?.name?.charAt(0) || 'H'}
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: '600', color: '#FFFFFF', fontSize: '15px' }}>Hosted by {listing.host?.name || 'Odyssey Host'}</p>
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>⭐ Verified Odyssey Host</p>
            </div>
          </div>

          {/* Quick stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            {[
              { icon: '⭐', value: listing.rating || 0, label: 'Rating' },
              { icon: '💬', value: listing.reviewCount || reviews.length, label: 'Reviews' },
              { icon: '👥', value: `Up to ${listing.maxGuests}`, label: 'Guests' },
              ...(listing.bedrooms  > 0 ? [{ icon: '🛏️', value: listing.bedrooms,  label: 'Bedrooms' }]  : []),
              ...(listing.bathrooms > 0 ? [{ icon: '🚿', value: listing.bathrooms, label: 'Bathrooms' }] : []),
            ].map((s, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{s.icon}</div>
                <p style={{ margin: 0, fontWeight: '700', color: '#FFFFFF', fontSize: '15px', fontFamily: 'Syne, serif' }}>{s.value}</p>
                <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '1rem' }}>About this listing</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.9, fontSize: '15px', whiteSpace: 'pre-line', margin: 0 }}>{listing.description}</p>
          </div>

          {/* Amenities */}
          {listing.amenities?.length > 0 && (
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '1rem' }}>What's included</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {listing.amenities.map(a => (
                  <div key={a} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(201,169,110,0.2)', border: '1px solid rgba(201,169,110,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FiCheck style={{ color: '#C9A96E', fontSize: '11px' }} />
                    </div>
                    <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{a}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {listing.tags?.length > 0 && (
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '1rem' }}>Tags</h2>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {listing.tags.map(tag => (
                  <span key={tag} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', padding: '6px 16px', borderRadius: '100px', fontSize: '13px', color: 'rgba(255,255,255,0.6)', fontWeight: '500' }}>{tag}</span>
                ))}
              </div>
            </div>
          )}

          {/* Connected Tools */}
          <ConnectedTools listing={listing} />

          {/* Availability */}
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '6px' }}>Availability</h2>
            {bookingMode === 'timeslot' ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 1rem' }}>Select a date for this {listing.type?.toLowerCase()}</p>
            ) : bookingMode === 'package' ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 1rem' }}>Select your start date — this {packageDays}-day package will auto-calculate your end date</p>
            ) : (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 1rem' }}>Select your check-in and check-out dates</p>
            )}
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px', display: 'grid', gridTemplateColumns: bookingMode === 'timeslot' ? '1fr' : '1fr 1fr', gap: '32px' }}>
              <MiniCalendar checkIn={checkIn} checkOut={checkOut}
                onSelect={({ checkIn: ci, checkOut: co }) => { setCheckIn(ci); setCheckOut(co); }}
                bookedDates={listing.bookedDates || []}
                mode={bookingMode}
                packageDays={packageDays} />
              {bookingMode === 'dates' && (
                <MiniCalendar checkIn={checkIn} checkOut={checkOut}
                  onSelect={({ checkIn: ci, checkOut: co }) => { setCheckIn(ci); setCheckOut(co); }}
                  bookedDates={listing.bookedDates || []}
                  mode={bookingMode}
                  packageDays={packageDays} />
              )}
            </div>
          </div>

          {/* ── REVIEWS SECTION ── */}
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '400', color: '#FFFFFF', fontFamily: 'Syne, serif', marginBottom: '1.5rem' }}>
              ⭐ {listing.rating || (reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0)} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
            </h2>

            {/* ── Write a review ── */}
            {user && user.role === 'traveler' && (
              <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '1rem', marginBottom: '16px' }}>
                  {userHasReviewed ? '✅ You already reviewed this listing' : '✍️ Write a Review'}
                </h3>
                {userHasReviewed ? (
                  <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: 0 }}>
                    You can delete your existing review below if you want to update it.
                  </p>
                ) : (
                  <>
                    <div style={{ marginBottom: '16px' }}>
                      <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>Your Rating</p>
                      <StarRatingInput value={reviewRating} onChange={setReviewRating} />
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>Your Review</label>
                      <textarea
                        value={reviewComment}
                        onChange={e => setReviewComment(e.target.value)}
                        placeholder="Share your experience — what did you love? What could be better?"
                        rows={4}
                        style={{ width: '100%', padding: '14px 16px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', resize: 'vertical', background: 'rgba(255,255,255,0.08)', transition: 'border 0.2s' }}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }}
                      onClick={handleSubmitReview} disabled={submittingReview || reviewRating === 0}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: reviewRating > 0 ? '#C9A96E' : 'rgba(255,255,255,0.08)', color: reviewRating > 0 ? '#2C2C2C' : 'rgba(255,255,255,0.3)', border: 'none', borderRadius: '100px', cursor: reviewRating > 0 ? 'pointer' : 'not-allowed', fontSize: '14px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                      {submittingReview ? 'Submitting...' : <><FiSend size={14} /> Submit Review</>}
                    </motion.button>
                  </>
                )}
              </div>
            )}

            {/* Sign in to review prompt */}
            {!user && (
              <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '16px', padding: '20px', marginBottom: '24px', textAlign: 'center' }}>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: '0 0 12px' }}>Sign in to write a review</p>
                <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }}
                  onClick={() => setShowLoginPrompt(true)}
                  style={{ padding: '10px 24px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif' }}>
                  Sign In to Review
                </motion.button>
              </div>
            )}

            {/* Reviews list */}
            {loadingReviews ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Loading reviews...</div>
            ) : reviews.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.06)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>✍️</div>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>No reviews yet — be the first!</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {reviews.map((review) => {
                  const isOwnReview = user && (review.user?._id || review.user) === user._id;
                  return (
                    <div key={review._id} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '20px', position: 'relative' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '13px', flexShrink: 0 }}>
                          {review.user?.name?.charAt(0) || '?'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontWeight: '600', color: '#FFFFFF', fontSize: '13px' }}>{review.user?.name || 'Anonymous'}</p>
                          <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>
                            {new Date(review.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '1px' }}>
                          {[1, 2, 3, 4, 5].map(s => (
                            <span key={s} style={{ color: s <= review.rating ? '#C9A96E' : 'rgba(255,255,255,0.2)', fontSize: '13px' }}>★</span>
                          ))}
                        </div>
                      </div>
                      <p style={{ margin: 0, color: 'rgba(255,255,255,0.65)', fontSize: '13px', lineHeight: 1.7 }}>{review.comment}</p>
                      {/* Delete button for own reviews or admin */}
                      {(isOwnReview || user?.role === 'admin') && (
                        <motion.button whileHover={{ scale: 1.1, color: '#D09090' }} whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeleteReview(review._id)}
                          style={{ position: 'absolute', top: '14px', right: '14px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', transition: 'color 0.2s' }}>
                          <FiTrash2 size={13} />
                        </motion.button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Booking Widget */}
        <div style={{ position: 'sticky', top: '90px' }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '24px', padding: '24px', boxShadow: '0 16px 48px rgba(0,0,0,0.3)' }}>

            {/* Price */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '2rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>₹{listing.price?.toLocaleString()}</span>
                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>/ {listing.priceUnit}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <FiStar style={{ color: '#C9A96E', fontSize: '12px' }} />
                <span style={{ fontSize: '13px', color: '#FFFFFF', fontWeight: '600' }}>{listing.rating || 0}</span>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>· {reviews.length} reviews</span>
              </div>
            </div>

            {/* Booking info banner */}
            {bookingMode === 'timeslot' && (
              <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '12px', padding: '12px 14px', marginBottom: '12px', fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
                Select a date and time slot for this {listing.type?.toLowerCase()}
              </div>
            )}
            {bookingMode === 'package' && (
              <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '12px', padding: '12px 14px', marginBottom: '12px', fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
                This is a {packageDays}-day package. Select your start date & the end date will be calculated automatically.
              </div>
            )}

            {/* Calendar widget */}
            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '16px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {bookingMode === 'timeslot' ? 'Select Date' : bookingMode === 'package' ? 'Start Date' : 'Select Dates'}
                </span>
                {checkIn && (
                  <button onClick={() => { setCheckIn(null); setCheckOut(null); setSelectedTimeSlot(''); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: '#C9A96E', fontFamily: 'DM Sans, sans-serif' }}>
                    Clear
                  </button>
                )}
              </div>

              {/* Date display */}
              <div style={{ display: 'grid', gridTemplateColumns: bookingMode === 'timeslot' ? '1fr' : '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '10px 12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <p style={{ margin: 0, fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '3px' }}>
                    {bookingMode === 'timeslot' ? 'Date' : 'Check-in'}
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: checkIn ? '#FFFFFF' : 'rgba(255,255,255,0.3)' }}>{formatDate(checkIn)}</p>
                </div>
                {bookingMode !== 'timeslot' && (
                  <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '10px 12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <p style={{ margin: 0, fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '3px' }}>
                      {bookingMode === 'package' ? 'End Date (auto)' : 'Check-out'}
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: checkOut ? '#FFFFFF' : 'rgba(255,255,255,0.3)' }}>{formatDate(checkOut)}</p>
                  </div>
                )}
              </div>

              <MiniCalendar checkIn={checkIn} checkOut={checkOut}
                onSelect={({ checkIn: ci, checkOut: co }) => { setCheckIn(ci); setCheckOut(co); }}
                bookedDates={listing.bookedDates || []}
                mode={bookingMode}
                packageDays={packageDays} />
            </div>

            {/* Time slot selector — only for timeslot mode */}
            {bookingMode === 'timeslot' && checkIn && (
              <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '14px', marginBottom: '12px' }}>
                <p style={{ margin: '0 0 10px', fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>Select Time Slot</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {TIME_SLOTS.map(slot => {
                    // Check if this slot is booked on the selected date
                    const isSlotBooked = (listing.bookedDates || []).some(b => {
                      if (!b.timeSlot || b.timeSlot !== slot) return false;
                      const bd = new Date(b.startDate); bd.setHours(0, 0, 0, 0);
                      const cd = new Date(checkIn); cd.setHours(0, 0, 0, 0);
                      return bd.toDateString() === cd.toDateString();
                    });
                    return (
                      <motion.button key={slot}
                        whileHover={!isSlotBooked ? { scale: 1.02 } : {}}
                        whileTap={!isSlotBooked ? { scale: 0.98 } : {}}
                        onClick={() => !isSlotBooked && setSelectedTimeSlot(slot)}
                        style={{ padding: '12px 16px', borderRadius: '12px', border: `1px solid ${selectedTimeSlot === slot ? '#C9A96E' : isSlotBooked ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.15)'}`, background: selectedTimeSlot === slot ? 'rgba(201,169,110,0.2)' : isSlotBooked ? 'rgba(255,255,255,0.03)' : 'transparent', color: selectedTimeSlot === slot ? '#C9A96E' : isSlotBooked ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.7)', cursor: isSlotBooked ? 'not-allowed' : 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: selectedTimeSlot === slot ? '600' : '400', textAlign: 'left', transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        {slot}
                        {isSlotBooked && <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>Booked</span>}
                        {selectedTimeSlot === slot && <FiCheck size={14} />}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Guests */}
            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '14px 16px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>Guests</p>
                <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                  Max {listing.maxGuests}{isPersonBased ? ' · price per person' : ''}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setGuests(g => Math.max(1, g - 1))}
                  style={{ width: '30px', height: '30px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                  <FiMinus size={12} />
                </motion.button>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF', minWidth: '20px', textAlign: 'center' }}>{guests}</span>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setGuests(g => Math.min(listing.maxGuests || 10, g + 1))}
                  style={{ width: '30px', height: '30px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                  <FiPlus size={12} />
                </motion.button>
              </div>
            </div>

            {/* Price breakdown */}
            <AnimatePresence>
              {(checkIn && (bookingMode !== 'timeslot' ? checkOut : true)) && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '12px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '14px' }}>
                    {[
                      { label: priceLabel, value: baseCost },
                      { label: 'Service fee (12%)', value: serviceFee },
                      { label: 'Taxes (8%)', value: taxes },
                    ].map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.4 }}>{item.label}</span>
                        <span style={{ fontSize: '12px', color: '#FFFFFF', fontWeight: '600' }}>₹{item.value.toLocaleString()}</span>
                      </div>
                    ))}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFFFFF' }}>Total</span>
                      <span style={{ fontSize: '14px', fontWeight: '700', color: '#C9A96E' }}>₹{total.toLocaleString()}</span>
                    </div>
                    {guests > 1 && (
                      <div style={{ marginTop: '8px', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '8px', padding: '8px 12px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: '12px', color: '#C9A96E' }}>✨ ₹{Math.round(total / guests).toLocaleString()} per person · split {guests} ways</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Book button */}
            <motion.button whileHover={{ scale: 1.02, background: '#C9A96E' }} whileTap={{ scale: 0.98 }} onClick={handleBook}
              style={{ width: '100%', padding: '16px', background: 'rgba(201,169,110,0.9)', color: '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginBottom: '10px', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {bookingMode === 'timeslot'
                ? (checkIn && selectedTimeSlot ? <><FiShield size={14} /> Reserve · ₹{total.toLocaleString()}</> : 'Select Date & Time Slot')
                : (checkIn && checkOut ? <><FiShield size={14} /> Reserve · ₹{total.toLocaleString()}</> : 'Select Dates to Reserve')
              }
            </motion.button>

            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '12px', margin: '0 0 16px' }}>You won't be charged yet</p>
          </div>

          {/* Gift CTA */}
          <div style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '20px', marginTop: '14px', textAlign: 'center' }}>
            <p style={{ margin: '0 0 4px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '15px' }}>Gift this experience 🎁</p>
            <p style={{ margin: '0 0 14px', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Send this exact listing as a gift to someone special</p>
            <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }}
             
onClick={() => {
  // ← Add this check:
  if (!user) { setShowLoginPrompt(true); return; }
  navigate('/gift-cards', { state: { giftListing: {  id: listing._id, title: listing.title, price: listing.price, priceUnit: listing.priceUnit, image: listing.images?.[0], city: listing.city, country: listing.country, type: listing.type } } });
}}
              style={{ padding: '10px 24px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '100px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
              Gift This {listing.type} →
            </motion.button>
          </div>
        </div>
      </div>

      {lightboxOpen && <Lightbox images={listing.images || []} startIndex={lightboxIndex} onClose={() => setLightboxOpen(false)} />}
      <LoginPrompt isOpen={showLoginPrompt} onClose={() => setShowLoginPrompt(false)} message="Sign in to book this listing and save it to your wishlist." />
      <WishlistPicker show={showWishlistPicker} onClose={() => setShowWishlistPicker(false)} listing={listing} onSaved={() => setWishlisted(true)} />
    </div>
  );
}