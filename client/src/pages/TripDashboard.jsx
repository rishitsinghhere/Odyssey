import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiMapPin, FiCalendar, FiUsers,
  FiCheck, FiArrowRight, FiX, FiTrash2
} from 'react-icons/fi';
import { tripsAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  upcoming:  { bg: 'rgba(106,154,106,0.2)',  color: '#8BCF8B', label: 'Upcoming'  },
  planning:  { bg: 'rgba(201,169,110,0.2)',  color: '#C9A96E', label: 'Planning'  },
  ongoing:   { bg: 'rgba(106,122,170,0.2)',  color: '#9BAAD0', label: 'Ongoing'   },
  completed: { bg: 'rgba(255,255,255,0.1)',  color: 'rgba(255,255,255,0.5)', label: 'Completed' },
};

const TYPE_COLORS = {
  Stay: '#C9A96E', Experience: '#6A9A6A', Service: '#6A7AAA', Package: '#AA6A6A',
  stay: '#C9A96E', experience: '#6A9A6A', service: '#6A7AAA', package: '#AA6A6A',
};

export default function TripDashboard() {
  const navigate = useNavigate();
  const { user }  = useAuth();

  const [trips,       setTrips]       = useState([]);
  const [bookings,    setBookings]    = useState([]);
  const [activeTrip,  setActiveTrip]  = useState(null);
  const [activeTab,   setActiveTab]   = useState('overview');
  const [loading,     setLoading]     = useState(true);
  const [showNewTrip, setShowNewTrip] = useState(false);
  const [newTripName, setNewTripName] = useState('');
  const [newTripDest, setNewTripDest] = useState('');
  const [creating,    setCreating]    = useState(false);

  // ── Load data ──────────────────────────────────────────
  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bookRes, tripRes] = await Promise.all([
        bookingAPI.getMy(),
        tripsAPI.getAll(),
      ]);
      const myBookings = bookRes.data?.bookings || [];
      const myTrips    = tripRes.data?.trips || [];

      setBookings(myBookings);

      if (myTrips.length > 0) {
        // Enrich trips with populated booking data
        const enriched = myTrips.map(t => enrichTrip(t, myBookings));
        setTrips(enriched);
        setActiveTrip(enriched[0]);
      } else if (myBookings.length > 0) {
        // Has bookings but no trip yet — show auto trip
        const auto = buildAutoTrip(myBookings);
        setTrips([auto]);
        setActiveTrip(auto);
      } else {
        setTrips([]);
        setActiveTrip(null);
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not load trips');
    } finally {
      setLoading(false);
    }
  };

  const enrichTrip = (t, allBookings) => {
    // Match booking IDs from trip to full booking objects
    const tripBookings = t.bookings?.map(b => {
      if (typeof b === 'object' && b.listing) return b;
      return allBookings.find(ab => ab._id === (b._id || b)) || b;
    }).filter(Boolean) || [];

    return {
      _id:         t._id,
      title:       t.title || 'My Trip',
      destination: t.destination || 'TBD',
      startDate:   t.startDate ? t.startDate.split('T')[0] : '',
      endDate:     t.endDate   ? t.endDate.split('T')[0]   : '',
      status:      t.status || 'planning',
      companions:  t.companions || 1,
      totalBudget: t.totalBudget || 0,
      coverImg:    t.coverImg || tripBookings[0]?.listing?.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=800',
      bookings:    tripBookings,
      checklist:   t.checklist || [],
    };
  };

  const buildAutoTrip = (myBookings) => ({
    _id:         'auto',
    title:       'My Bookings',
    destination: myBookings[0]?.listing?.city || 'Various',
    startDate:   myBookings[0]?.checkIn?.split('T')[0] || '',
    endDate:     myBookings[myBookings.length - 1]?.checkOut?.split('T')[0] || '',
    status:      'upcoming',
    companions:  1,
    totalBudget: 0,
    coverImg:    myBookings[0]?.listing?.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=800',
    bookings:    myBookings,
    checklist:   [],
  });

  // ── Create trip ────────────────────────────────────────
  const handleCreateTrip = async () => {
    if (!newTripName.trim()) return toast.error('Please enter a trip name');
    setCreating(true);
    try {
      const res = await tripsAPI.create({
        title:       newTripName.trim(),
        destination: newTripDest.trim() || 'TBD',
        companions:  1,
        status:      'planning',
      });
      const t = res.data?.trip || res.data;
      const enriched = enrichTrip(t, bookings);
      setTrips(prev => [...prev, enriched]);
      setActiveTrip(enriched);
      setActiveTab('overview');
      toast.success(`"${enriched.title}" created! 🗺️`);
    } catch {
      // Local fallback
      const local = {
        _id: Date.now().toString(), title: newTripName.trim(),
        destination: newTripDest.trim() || 'TBD',
        startDate: '', endDate: '', status: 'planning', companions: 1,
        totalBudget: 0, coverImg: 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=800',
        bookings: [], checklist: [],
      };
      setTrips(prev => [...prev, local]);
      setActiveTrip(local);
      toast.success(`"${local.title}" created!`);
    } finally {
      setNewTripName(''); setNewTripDest('');
      setShowNewTrip(false); setCreating(false);
    }
  };

  // ── Toggle checklist item ──────────────────────────────
  const toggleChecklist = async (itemId) => {
    const updated = activeTrip.checklist.map(c =>
      (c.id === itemId || c._id === itemId) ? { ...c, checked: !c.checked } : c
    );
    const updatedTrip = { ...activeTrip, checklist: updated };
    setActiveTrip(updatedTrip);
    setTrips(prev => prev.map(t => t._id === activeTrip._id ? updatedTrip : t));
    if (activeTrip._id !== 'auto') {
      try { await tripsAPI.updateChecklist(activeTrip._id, updated); } catch {}
    }
  };

  // ── Helpers ────────────────────────────────────────────
  const getTitle = b => b.listing?.title || b.title || 'Booking';
  const getPrice = b => b.totalPrice || b.costBreakdown?.total || 0;
  const getImg   = b => b.listing?.images?.[0] || '';
  const getType  = b => b.listing?.type || b.type || '';
  const getDate  = b => b.checkIn ? new Date(b.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';

  const totalSpent    = activeTrip?.bookings.reduce((s, b) => s + getPrice(b), 0) || 0;
  const perPerson     = (activeTrip?.companions || 1) > 0 ? Math.round(totalSpent / (activeTrip?.companions || 1)) : 0;
  const checklistDone = activeTrip?.checklist.filter(c => c.checked).length || 0;

  const tabs = [
    { id: 'overview',  label: 'Overview' },
    { id: 'bookings',  label: `Bookings (${activeTrip?.bookings.length || 0})` },
    { id: 'checklist', label: `Checklist (${checklistDone}/${activeTrip?.checklist.length || 0})` },
    { id: 'budget',    label: 'Budget' },
  ];

  // ── NOT LOGGED IN ──────────────────────────────────────
  if (!user) return (
    <div style={{ minHeight: '100vh', paddingTop: '70px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', maxWidth: '400px', padding: '2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🗺️</div>
        <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '2rem', marginBottom: '10px' }}>Your Trips</h2>
        <p style={{ color: 'rgba(255,255,255,0.55)', marginBottom: '2rem', lineHeight: 1.7 }}>Sign in to view your bookings, manage checklists and track your budget.</p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/login')}
            style={{ padding: '13px 28px', background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
            Sign In
          </motion.button>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
            style={{ padding: '13px 28px', background: 'transparent', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif' }}>
            Browse Listings
          </motion.button>
        </div>
      </motion.div>
    </div>
  );

  // ── LOADING ────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: '100vh', paddingTop: '70px', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem', display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
        <div>{[1,2,3].map(i => <div key={i} style={{ height: '100px', borderRadius: '16px', background: 'rgba(255,255,255,0.07)', marginBottom: '10px' }} />)}</div>
        <div>
          <div style={{ height: '200px', borderRadius: '24px', background: 'rgba(255,255,255,0.07)', marginBottom: '10px' }} />
          {[1,2,3].map(i => <div key={i} style={{ height: '60px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', marginBottom: '10px' }} />)}
        </div>
      </div>
    </div>
  );

  // ── NO TRIPS ───────────────────────────────────────────
  if (trips.length === 0) return (
    <div style={{ minHeight: '100vh', paddingTop: '70px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', maxWidth: '420px', padding: '2rem' }}>
        <motion.div animate={{ y: [0,-8,0] }} transition={{ duration: 2, repeat: Infinity }}>
          <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🗺️</div>
        </motion.div>
        <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '2rem', marginBottom: '10px' }}>No trips yet</h2>
        <p style={{ color: 'rgba(255,255,255,0.55)', marginBottom: '2rem', lineHeight: 1.7 }}>
          Book a listing and your trip will appear here automatically, or create one manually.
        </p>
        {showNewTrip ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '20px', padding: '20px', marginBottom: '16px', textAlign: 'left' }}>
            {[
              { placeholder: 'Trip name (e.g. Goa 2025)', value: newTripName, setter: setNewTripName, autoFocus: true },
              { placeholder: 'Destination (optional)', value: newTripDest, setter: setNewTripDest, autoFocus: false },
            ].map((f, i) => (
              <input key={i} type="text" placeholder={f.placeholder} value={f.value} onChange={e => f.setter(e.target.value)} autoFocus={f.autoFocus}
                onKeyDown={e => e.key === 'Enter' && handleCreateTrip()}
                style={{ width: '100%', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', outline: 'none', fontFamily: 'DM Sans, sans-serif', marginBottom: '10px', boxSizing: 'border-box', color: '#FFFFFF', background: 'rgba(255,255,255,0.08)' }} />
            ))}
            <div style={{ display: 'flex', gap: '8px' }}>
              <motion.button whileHover={{ scale: 1.03, background: '#D4B480' }} whileTap={{ scale: 0.97 }} onClick={handleCreateTrip} disabled={creating}
                style={{ flex: 1, padding: '12px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif' }}>
                {creating ? 'Creating...' : 'Create Trip 🗺️'}
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setShowNewTrip(false)}
                style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans, sans-serif' }}>
                Cancel
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }} onClick={() => setShowNewTrip(true)}
              style={{ padding: '14px 28px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', backdropFilter: 'blur(8px)' }}>
              <FiPlus size={16} /> Plan a Trip
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
              style={{ padding: '14px 28px', background: 'transparent', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
              Book a Listing
            </motion.button>
          </div>
        )}
      </motion.div>
    </div>
  );

  // ── MAIN DASHBOARD ─────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* Header */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '2.5rem 3rem' }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto' }}>
          <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '8px' }}>Your Journey</p>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFFFF', margin: 0 }}>
            Trip <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Dashboard</em>
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem', display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem', alignItems: 'start' }}>

        {/* ── SIDEBAR ── */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>My Trips ({trips.length})</h2>
            <motion.button whileHover={{ scale: 1.05, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewTrip(p => !p)}
              style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
              <FiPlus size={13} /> New Trip
            </motion.button>
          </div>

          <AnimatePresence>
            {showNewTrip && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '12px' }}>
                <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '18px', padding: '16px' }}>
                  {[
                    { placeholder: 'Trip name...', value: newTripName, setter: setNewTripName, autoFocus: true },
                    { placeholder: 'Destination (optional)', value: newTripDest, setter: setNewTripDest, autoFocus: false },
                  ].map((f, i) => (
                    <input key={i} type="text" placeholder={f.placeholder} value={f.value} onChange={e => f.setter(e.target.value)} autoFocus={f.autoFocus}
                      onKeyDown={e => e.key === 'Enter' && handleCreateTrip()}
                      style={{ width: '100%', padding: '10px 14px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', fontSize: '14px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', outline: 'none', marginBottom: '8px', boxSizing: 'border-box', background: 'rgba(255,255,255,0.08)' }} />
                  ))}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <motion.button whileHover={{ scale: 1.03, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.97 }} onClick={handleCreateTrip} disabled={creating}
                      style={{ flex: 1, padding: '9px', background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                      {creating ? '...' : 'Create'}
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => { setShowNewTrip(false); setNewTripName(''); setNewTripDest(''); }}
                      style={{ padding: '9px 14px', background: 'none', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif' }}>
                      Cancel
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Trip list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {trips.map(trip => {
              const s = STATUS_STYLES[trip.status] || STATUS_STYLES.planning;
              const isActive = activeTrip?._id === trip._id;
              return (
                <motion.div key={trip._id} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { setActiveTrip(trip); setActiveTab('overview'); }}
                  style={{ background: isActive ? 'rgba(201,169,110,0.18)' : 'rgba(255,255,255,0.07)', border: `1px solid ${isActive ? 'rgba(201,169,110,0.5)' : 'rgba(255,255,255,0.12)'}`, backdropFilter: 'blur(20px)', borderRadius: '18px', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.2s', boxShadow: isActive ? '0 8px 24px rgba(0,0,0,0.3)' : 'none' }}>
                  <div style={{ position: 'relative', height: '80px', overflow: 'hidden' }}>
                    <img src={trip.coverImg} alt={trip.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=400'; }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }} />
                    <span style={{ position: 'absolute', top: '8px', right: '8px', background: s.bg, color: s.color, padding: '2px 10px', borderRadius: '100px', fontSize: '10px', fontWeight: '700' }}>{s.label}</span>
                  </div>
                  <div style={{ padding: '12px' }}>
                    <p style={{ margin: '0 0 3px', fontWeight: '600', fontSize: '14px', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>{trip.title}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{trip.destination}</p>
                      <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{trip.bookings.length} bookings</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.button whileHover={{ borderColor: '#C9A96E', color: '#C9A96E' }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/explore')}
            style={{ width: '100%', marginTop: '14px', padding: '14px', background: 'none', border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '16px', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
            <FiPlus size={13} /> Book another listing
          </motion.button>
        </div>

        {/* ── RIGHT PANEL ── */}
        {activeTrip && (
          <div>
            {/* Trip hero */}
            <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', height: '200px', marginBottom: '1.5rem', boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}>
              <img src={activeTrip.coverImg} alt={activeTrip.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=800'; }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.75), rgba(0,0,0,0.2))' }} />
              <div style={{ position: 'absolute', inset: 0, padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ background: STATUS_STYLES[activeTrip.status]?.bg, color: STATUS_STYLES[activeTrip.status]?.color, padding: '3px 12px', borderRadius: '100px', fontSize: '11px', fontWeight: '700', display: 'inline-block', marginBottom: '8px', backdropFilter: 'blur(8px)' }}>
                      {STATUS_STYLES[activeTrip.status]?.label}
                    </span>
                    <h1 style={{ margin: 0, color: '#FFFFFF', fontSize: 'clamp(1.3rem, 2.5vw, 1.8rem)', fontFamily: 'Syne, serif', fontWeight: '400' }}>{activeTrip.title}</h1>
                    <div style={{ display: 'flex', gap: '14px', marginTop: '6px', flexWrap: 'wrap' }}>
                      {[
                        { icon: <FiMapPin size={11} />, text: activeTrip.destination },
                        activeTrip.startDate && { icon: <FiCalendar size={11} />, text: `${activeTrip.startDate}${activeTrip.endDate ? ` → ${activeTrip.endDate}` : ''}` },
                        { icon: <FiUsers size={11} />, text: `${activeTrip.companions} traveler${activeTrip.companions > 1 ? 's' : ''}` },
                      ].filter(Boolean).map((item, i) => (
                        <span key={i} style={{ color: 'rgba(255,255,255,0.75)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          {item.icon} {item.text}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {[
                      { value: activeTrip.bookings.length, label: 'Bookings' },
                      { value: `₹${totalSpent.toLocaleString()}`, label: 'Spent' },
                    ].map((s, i) => (
                      <div key={i} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', padding: '10px 16px', borderRadius: '14px' }}>
                        <p style={{ margin: 0, fontWeight: '700', color: '#FFFFFF', fontSize: '1rem', fontFamily: 'Syne, serif' }}>{s.value}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.07)', padding: '4px', borderRadius: '100px', width: 'fit-content', border: '1px solid rgba(255,255,255,0.12)', flexWrap: 'wrap' }}>
              {tabs.map(tab => (
                <motion.button key={tab.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setActiveTab(tab.id)}
                  style={{ padding: '8px 18px', borderRadius: '100px', border: 'none', background: activeTab === tab.id ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeTab === tab.id ? '#FFFFFF' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '13px', fontWeight: activeTab === tab.id ? '600' : '400', fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap', transition: 'all 0.2s' }}>
                  {tab.label}
                </motion.button>
              ))}
            </div>

            <AnimatePresence mode="wait">

              {/* ── OVERVIEW ── */}
              {activeTab === 'overview' && (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '1.5rem' }}>
                    {[
                      { label: 'Bookings', value: activeTrip.bookings.length, icon: '📋' },
                      { label: 'Total Spent', value: `₹${totalSpent.toLocaleString()}`, icon: '💰' },
                      { label: 'Per Person', value: `₹${perPerson.toLocaleString()}`, icon: '👤' },
                      { label: 'Checklist', value: `${checklistDone}/${activeTrip.checklist.length}`, icon: '✅' },
                    ].map((s, i) => (
                      <motion.div key={i} whileHover={{ y: -3 }} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{s.icon}</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>{s.value}</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{s.label}</div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Recent bookings */}
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '22px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontFamily: 'Syne, serif', color: '#FFFFFF' }}>Recent Bookings</h3>
                      <motion.button whileHover={{ scale: 1.04 }} onClick={() => setActiveTab('bookings')}
                        style={{ background: 'none', border: 'none', color: '#C9A96E', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        View all <FiArrowRight size={12} />
                      </motion.button>
                    </div>
                    {activeTrip.bookings.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginBottom: '14px' }}>No bookings yet</p>
                        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                          style={{ padding: '10px 22px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                          Explore Listings →
                        </motion.button>
                      </div>
                    ) : activeTrip.bookings.slice(0, 3).map((b, i) => (
                      <div key={b._id || i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
                        {getImg(b) && <img src={getImg(b)} alt="" style={{ width: '46px', height: '46px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} onError={e => { e.target.style.display = 'none'; }} />}
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontWeight: '500', color: '#FFFFFF', fontSize: '14px' }}>{getTitle(b)}</p>
                          <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{getDate(b)}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ margin: '0 0 3px', fontWeight: '600', color: '#FFFFFF', fontSize: '14px' }}>₹{getPrice(b).toLocaleString()}</p>
                          <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', background: b.status === 'confirmed' ? 'rgba(106,154,106,0.2)' : 'rgba(201,169,110,0.2)', color: b.status === 'confirmed' ? '#8BCF8B' : '#C9A96E' }}>
                            {b.status || 'pending'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Checklist preview */}
                  {activeTrip.checklist.length > 0 && (
                    <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '22px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontFamily: 'Syne, serif', color: '#FFFFFF' }}>Checklist — {checklistDone}/{activeTrip.checklist.length}</h3>
                        <motion.button whileHover={{ scale: 1.04 }} onClick={() => setActiveTab('checklist')}
                          style={{ background: 'none', border: 'none', color: '#C9A96E', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          View all <FiArrowRight size={12} />
                        </motion.button>
                      </div>
                      <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', marginBottom: '14px', overflow: 'hidden' }}>
                        <div style={{ width: `${activeTrip.checklist.length > 0 ? (checklistDone / activeTrip.checklist.length) * 100 : 0}%`, height: '100%', background: '#C9A96E', borderRadius: '3px', transition: 'width 0.4s' }} />
                      </div>
                      {activeTrip.checklist.slice(0, 4).map((item, i) => (
                        <div key={item._id || item.id || i} onClick={() => toggleChecklist(item._id || item.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', cursor: 'pointer', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                          <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${item.checked ? '#C9A96E' : 'rgba(255,255,255,0.2)'}`, background: item.checked ? '#C9A96E' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                            {item.checked && <FiCheck size={10} color="#2C2C2C" />}
                          </div>
                          <span style={{ fontSize: '13px', color: item.checked ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.8)', textDecoration: item.checked ? 'line-through' : 'none' }}>
                            {item.text || item.item}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── BOOKINGS ── */}
              {activeTab === 'bookings' && (
                <motion.div key="bookings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  {activeTrip.bookings.length === 0 ? (
                    <div style={{ background: 'rgba(255,255,255,0.06)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '20px', padding: '4rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🧭</div>
                      <h3 style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'Syne, serif', fontWeight: '400', marginBottom: '8px' }}>No bookings yet</h3>
                      <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                        style={{ background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', padding: '12px 24px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
                        Explore Listings →
                      </motion.button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {activeTrip.bookings.map((b, i) => (
                        <motion.div key={b._id || i} whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.4)' }}
                          style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px', padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', transition: 'all 0.2s' }}>
                          {getImg(b) && <img src={getImg(b)} alt="" style={{ width: '80px', height: '68px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }} onError={e => { e.target.style.display = 'none'; }} />}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '5px', flexWrap: 'wrap' }}>
                              {getType(b) && <span style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', color: TYPE_COLORS[getType(b)] || '#C9A96E', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '100px' }}>{getType(b)}</span>}
                              <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', background: b.status === 'confirmed' ? 'rgba(106,154,106,0.2)' : 'rgba(201,169,110,0.2)', color: b.status === 'confirmed' ? '#8BCF8B' : '#C9A96E', fontWeight: '600' }}>
                                {b.status || 'pending'}
                              </span>
                            </div>
                            <p style={{ margin: '0 0 4px', fontWeight: '600', color: '#FFFFFF', fontSize: '15px', fontFamily: 'Syne, serif' }}>{getTitle(b)}</p>
                            <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <FiCalendar size={11} /> {getDate(b)}
                              {b.timeSlot && <span style={{ marginLeft: '8px' }}>⏰ {b.timeSlot}</span>}
                            </p>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <p style={{ margin: '0 0 4px', fontWeight: '700', color: '#FFFFFF', fontSize: '18px', fontFamily: 'Syne, sans-serif' }}>₹{getPrice(b).toLocaleString()}</p>
                            {activeTrip.companions > 1 && <p style={{ margin: 0, color: 'rgba(255,255,255,0.45)', fontSize: '12px' }}>₹{Math.round(getPrice(b) / activeTrip.companions).toLocaleString()} each</p>}
                          </div>
                        </motion.div>
                      ))}
                      <motion.button whileHover={{ borderColor: '#C9A96E', color: '#C9A96E' }} whileTap={{ scale: 0.97 }} onClick={() => navigate('/explore')}
                        style={{ width: '100%', padding: '14px', background: 'none', border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '16px', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
                        <FiPlus /> Add another booking
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── CHECKLIST ── */}
              {activeTab === 'checklist' && (
                <motion.div key="checklist" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontFamily: 'Syne, serif', color: '#FFFFFF' }}>Travel Checklist</h3>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>{checklistDone} / {activeTrip.checklist.length} done</span>
                        <motion.button whileHover={{ scale: 1.05, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/checklist')}
                          style={{ padding: '6px 14px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                          + Generate
                        </motion.button>
                      </div>
                    </div>
                    {activeTrip.checklist.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🧳</div>
                        <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '14px', fontSize: '14px' }}>No checklist yet</p>
                        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginBottom: '16px' }}>
                          Use the Checklist Generator and save to this trip
                        </p>
                        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/checklist')}
                          style={{ padding: '10px 22px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                          Generate Checklist →
                        </motion.button>
                      </div>
                    ) : (
                      <>
                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '1.5rem', overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${(checklistDone / activeTrip.checklist.length) * 100}%` }} transition={{ duration: 0.5 }}
                            style={{ height: '100%', background: '#C9A96E', borderRadius: '4px' }} />
                        </div>
                        {activeTrip.checklist.map(item => (
                          <motion.div key={item._id || item.id} whileHover={{ x: 3 }} onClick={() => toggleChecklist(item._id || item.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', borderRadius: '12px', background: item.checked ? 'rgba(201,169,110,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${item.checked ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.08)'}`, marginBottom: '6px', cursor: 'pointer', transition: 'all 0.2s' }}>
                            <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: `2px solid ${item.checked ? '#C9A96E' : 'rgba(255,255,255,0.2)'}`, background: item.checked ? '#C9A96E' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                              {item.checked && <FiCheck size={11} color="#2C2C2C" />}
                            </div>
                            <span style={{ fontSize: '14px', color: item.checked ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.8)', textDecoration: item.checked ? 'line-through' : 'none', flex: 1 }}>
                              {item.text || item.item}
                            </span>
                            {item.category && <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.category}</span>}
                          </motion.div>
                        ))}
                      </>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ── BUDGET ── */}
              {activeTab === 'budget' && (
                <motion.div key="budget" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '1.5rem' }}>
                    {[
                      { label: 'Total Spent', value: `₹${totalSpent.toLocaleString()}`, icon: '💰', color: '#FFFFFF' },
                      { label: 'Per Person', value: `₹${perPerson.toLocaleString()}`, icon: '👤', color: '#C9A96E' },
                      { label: 'Bookings',   value: activeTrip.bookings.length,          icon: '📋', color: '#FFFFFF' },
                      { label: 'Travelers',  value: activeTrip.companions,                icon: '👥', color: '#9BAAD0' },
                    ].map((s, i) => (
                      <motion.div key={i} whileHover={{ y: -3 }} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '20px' }}>
                        <div style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{s.icon}</div>
                        <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: s.color, fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
                        <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{s.label}</p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Spending breakdown */}
                  {activeTrip.bookings.length > 0 && (
                    <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '22px' }}>
                      <h3 style={{ margin: '0 0 1.5rem', fontSize: '1rem', fontFamily: 'Syne, serif', color: '#FFFFFF' }}>Spending Breakdown</h3>
                      {activeTrip.bookings.map((b, i) => {
                        const price = getPrice(b);
                        const pct   = totalSpent > 0 ? Math.round((price / totalSpent) * 100) : 0;
                        return (
                          <div key={b._id || i} style={{ marginBottom: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                              <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', fontWeight: '500' }}>{getTitle(b)}</span>
                              <span style={{ fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>₹{price.toLocaleString()} <span style={{ color: 'rgba(255,255,255,0.35)', fontWeight: '400' }}>({pct}%)</span></span>
                            </div>
                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, delay: i * 0.1 }}
                                style={{ height: '100%', background: TYPE_COLORS[getType(b)] || '#C9A96E', borderRadius: '4px' }} />
                            </div>
                          </div>
                        );
                      })}
                      {activeTrip.companions > 1 && totalSpent > 0 && (
                        <div style={{ marginTop: '1.5rem', background: 'rgba(201,169,110,0.12)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '14px', padding: '18px' }}>
                          <p style={{ margin: '0 0 12px', fontWeight: '700', color: '#C9A96E', fontSize: '14px' }}>✨ Cost Split ({activeTrip.companions} travelers)</p>
                          {activeTrip.bookings.map((b, i) => (
                            <div key={b._id || i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{getTitle(b)}</span>
                              <span style={{ fontSize: '13px', color: '#C9A96E', fontWeight: '700' }}>₹{Math.round(getPrice(b) / activeTrip.companions).toLocaleString()} each</span>
                            </div>
                          ))}
                          <div style={{ borderTop: '1px solid rgba(201,169,110,0.2)', paddingTop: '10px', marginTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFFFFF' }}>Total per person</span>
                            <span style={{ fontSize: '14px', fontWeight: '700', color: '#C9A96E' }}>₹{perPerson.toLocaleString()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
