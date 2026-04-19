import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiX, FiPlus, FiStar, FiMapPin, FiCheck, FiMinus, FiSearch } from 'react-icons/fi';
import { listingAPI } from '../services/api';
import toast from 'react-hot-toast';

const TYPE_COLORS = {
  Stay:       { bg: '#FDF6EC', text: '#C9A96E' },
  Experience: { bg: '#EDF4ED', text: '#4A8A4A' },
  Service:    { bg: '#EDF0F8', text: '#6A7AAA' },
  Package:    { bg: '#FDECEA', text: '#AA6A6A' },
};

export default function Compare() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const [allListings, setAllListings]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [selected, setSelected]         = useState([]); // max 3
  const [showPicker, setShowPicker]     = useState(false);
  const [pickerSlot, setPickerSlot]     = useState(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerType, setPickerType]     = useState('All');

  // ── Fetch all listings ──────────────────────────────────────
  useEffect(() => {
  const fetch = async () => {
    try {
      setLoading(true);
      const res = await listingAPI.getAll();
      const all = res.data?.listings || res.data?.data || [];
      setAllListings(all);

      const stateListings = location.state?.listings;
      const singleListing = location.state?.singleListing; // ← new flag

      if (stateListings?.length > 0) {
        const matched = stateListings.map(sl =>
          all.find(l => l._id === (sl._id || sl.id)) || sl
        ).slice(0, 3);

        if (singleListing) {
          // Coming from ListingDetail — show only that 1 listing, no auto-fill
          setSelected(matched.slice(0, 1));
        } else {
          setSelected(matched);
        }
      } else {
        // Default: show 2 featured
        const featured = all.filter(l => l.featured).slice(0, 2);
        setSelected(featured.length >= 2 ? featured : all.slice(0, 2));
      }
    } catch (err) {
      toast.error('Could not load listings');
    } finally {
      setLoading(false);
    }
  };
  fetch();
}, []);
  // ── Picker helpers ──────────────────────────────────────────
  const openPicker = (slot) => {
    setPickerSlot(slot);
    setPickerSearch('');
    setPickerType('All');
    setShowPicker(true);
  };

  const pickListing = (listing) => {
    if (pickerSlot === 'add') {
      if (selected.length >= 3) return toast.error('Maximum 3 listings');
      if (selected.find(s => s._id === listing._id)) return toast.error('Already added');
      setSelected(prev => [...prev, listing]);
    } else {
      setSelected(prev => prev.map((s, i) => i === pickerSlot ? listing : s));
    }
    setShowPicker(false);
  };

  const removeListing = (idx) => setSelected(prev => prev.filter((_, i) => i !== idx));

  const available = allListings.filter(l => !selected.find(s => s._id === l._id));
  const pickerFiltered = available.filter(l => {
    const matchSearch = !pickerSearch ||
      l.title.toLowerCase().includes(pickerSearch.toLowerCase()) ||
      l.city.toLowerCase().includes(pickerSearch.toLowerCase());
    const matchType = pickerType === 'All' || l.type === pickerType;
    return matchSearch && matchType;
  });

  // ── Comparison data ─────────────────────────────────────────
  const bestPrice  = selected.length > 0 ? Math.min(...selected.map(l => l.price)) : 0;
  const bestRating = selected.length > 0 ? Math.max(...selected.map(l => l.rating || 0)) : 0;
  const bestGuests = selected.length > 0 ? Math.max(...selected.map(l => l.maxGuests || 0)) : 0;

  const isBest = (listing, key) => {
    if (key === 'price')     return listing.price === bestPrice;
    if (key === 'rating')    return listing.rating === bestRating;
    if (key === 'maxGuests') return listing.maxGuests === bestGuests;
    return false;
  };

  const COMPARE_ROWS = [
    {
      label: 'Price', key: 'price',
      render: l => `₹${l.price?.toLocaleString()} / ${l.priceUnit}`,
    },
    {
      label: 'Rating', key: 'rating',
      render: l => `⭐ ${l.rating} (${l.reviewCount} reviews)`,
    },
    {
      label: 'Max Guests', key: 'maxGuests',
      render: l => l.maxGuests ? `${l.maxGuests} guests` : '—',
    },
    {
      label: 'Bedrooms', key: 'bedrooms',
      render: l => l.bedrooms > 0 ? `${l.bedrooms} BR` : '—',
    },
    {
      label: 'Bathrooms', key: 'bathrooms',
      render: l => l.bathrooms > 0 ? `${l.bathrooms} BA` : '—',
    },
    {
      label: 'Duration', key: 'duration',
      render: l => l.duration || '—',
    },
    {
      label: 'Category', key: 'category',
      render: l => l.category || '—',
    },
    {
      label: 'Location', key: 'city',
      render: l => `${l.city}, ${l.country}`,
    },
  ];

  // All amenities across selected listings
  const allAmenities = [...new Set(selected.flatMap(l => l.amenities || []))].sort();

  // Verdict scoring
  const getScore = (l) => ({
    value:    l.price === bestPrice ? 3 : l.price < bestPrice * 1.5 ? 2 : 1,
    rating:   l.rating === bestRating ? 3 : l.rating >= bestRating - 0.1 ? 2 : 1,
    capacity: l.maxGuests === bestGuests ? 3 : 2,
  });

  const maxTotal = selected.length > 0
    ? Math.max(...selected.map(l => { const s = getScore(l); return s.value + s.rating + s.capacity; }))
    : 0;

  const cols = Math.min(selected.length + (selected.length < 3 ? 1 : 0), 4);

  // ── LOADING ─────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: '100vh', paddingTop: '70px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#C9A96E', borderRadius: '50%', margin: '0 auto 12px' }} />
        <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading listings...</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* ── GLASS PAGE HEADER ── */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '2.5rem 3rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <motion.button whileHover={{ x: -4 }} onClick={() => navigate(-1)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', marginBottom: '12px', padding: 0 }}>
            <FiArrowLeft /> Back
          </motion.button>

          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFFFF', margin: 0 }}>
            Compare <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Listings</em>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '8px' }}>Side-by-side comparison of up to 3 stays, experiences, services or packages</p>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 3rem' }}>

        {/* Listing header cards */}
        <div style={{ display: 'grid', gridTemplateColumns: `220px repeat(${cols}, 1fr)`, gap: '14px', marginBottom: '14px', alignItems: 'stretch' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {selected.length} of 3 selected
            </span>
          </div>

          {selected.map((listing, idx) => {
            const typeColor = TYPE_COLORS[listing.type] || TYPE_COLORS.Stay;
            const img = listing.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600';
            return (
              <motion.div key={listing._id || idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '20px', overflow: 'hidden', position: 'relative' }}>
                <motion.button whileHover={{ scale: 1.1, background: 'rgba(255,80,80,0.2)' }} whileTap={{ scale: 0.9 }} onClick={() => removeListing(idx)}
                  style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 10, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', border: 'none', width: '28px', height: '28px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', transition: 'all 0.2s' }}>
                  <FiX size={13} />
                </motion.button>
                <div style={{ height: '170px', overflow: 'hidden', position: 'relative', cursor: 'pointer' }} onClick={() => navigate(`/listing/${listing._id}`)}>
                  <motion.img whileHover={{ scale: 1.06 }} transition={{ duration: 0.4 }} src={img} alt={listing.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600'; }} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent 60%)' }} />
                  <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '36px' }}>
                    <span style={{ background: typeColor.bg, color: typeColor.text, padding: '3px 10px', borderRadius: '100px', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{listing.type}</span>
                  </div>
                  {listing.featured && <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#C9A96E', color: '#2C2C2C', padding: '3px 10px', borderRadius: '100px', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase' }}>⭐ Featured</div>}
                </div>
                <div style={{ padding: '16px' }}>
                  <h3 style={{ margin: '0 0 5px', fontSize: '14px', fontFamily: 'Syne, serif', color: '#FFFFFF', lineHeight: 1.3, fontWeight: '500' }}>{listing.title}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                    <FiMapPin style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }} />
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{listing.city}, {listing.country}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '14px' }}>
                    <FiStar style={{ color: '#C9A96E', fontSize: '11px' }} />
                    <span style={{ fontSize: '12px', color: '#FFFFFF', fontWeight: '600' }}>{listing.rating}</span>
                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>({listing.reviewCount})</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <motion.button whileHover={{ background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }} onClick={() => navigate(`/listing/${listing._id}`)}
                      style={{ flex: 1, padding: '9px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '10px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                      View
                    </motion.button>
                    <motion.button whileHover={{ background: 'rgba(255,255,255,0.12)' }} whileTap={{ scale: 0.96 }} onClick={() => openPicker(idx)}
                      style={{ padding: '9px 12px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', background: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                      Swap
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {selected.length < 3 && (
            <motion.div whileHover={{ borderColor: '#C9A96E', background: 'rgba(201,169,110,0.05)', y: -4 }} whileTap={{ scale: 0.98 }}
              onClick={() => openPicker('add')}
              style={{ background: 'transparent', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', cursor: 'pointer', minHeight: '300px', transition: 'all 0.2s' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <FiPlus style={{ color: '#C9A96E', fontSize: '1.4rem' }} />
              </div>
              <p style={{ margin: 0, fontWeight: '600', color: 'rgba(255,255,255,0.6)', fontSize: '14px', fontFamily: 'Syne, serif' }}>Add listing</p>
              <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>Up to 3 total</p>
            </motion.div>
          )}
        </div>

        {selected.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '4rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚖️</div>
            <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '1.5rem', marginBottom: '8px' }}>No listings selected</h3>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '24px' }}>Add listings above to start comparing</p>
            <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }} onClick={() => openPicker('add')}
              style={{ padding: '12px 28px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
              + Add First Listing
            </motion.button>
          </motion.div>
        ) : (
          <>
            {/* Key Details Table */}
            <div style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', overflow: 'hidden', marginBottom: '14px' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)' }}>
                <h3 style={{ margin: 0, fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1rem' }}>Key Details</h3>
              </div>
              {COMPARE_ROWS.map((row, rowIdx) => (
                <div key={row.key} style={{ display: 'grid', gridTemplateColumns: `220px repeat(${selected.length}, 1fr)`, borderBottom: rowIdx < COMPARE_ROWS.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none', background: rowIdx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <div style={{ padding: '15px 24px', display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{row.label}</span>
                  </div>
                  {selected.map((listing, idx) => {
                    const best = isBest(listing, row.key);
                    return (
                      <div key={listing._id || idx} style={{ padding: '15px 20px', borderLeft: '1px solid rgba(255,255,255,0.06)', background: best ? 'rgba(201,169,110,0.08)' : 'transparent', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', color: best ? '#C9A96E' : 'rgba(255,255,255,0.8)', fontWeight: best ? '700' : '400' }}>{row.render(listing)}</span>
                        {best && <span style={{ fontSize: '9px', fontWeight: '800', color: '#C9A96E', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', padding: '2px 7px', borderRadius: '100px', textTransform: 'uppercase', letterSpacing: '0.5px', flexShrink: 0 }}>Best</span>}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Amenities Table */}
            {allAmenities.length > 0 && (
              <div style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', overflow: 'hidden', marginBottom: '14px' }}>
                <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)' }}>
                  <h3 style={{ margin: 0, fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1rem' }}>Amenities</h3>
                </div>
                {allAmenities.map((amenity, i) => (
                  <div key={amenity} style={{ display: 'grid', gridTemplateColumns: `220px repeat(${selected.length}, 1fr)`, borderBottom: i < allAmenities.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                    <div style={{ padding: '13px 24px', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{amenity}</span>
                    </div>
                    {selected.map((listing, idx) => {
                      const has = listing.amenities?.includes(amenity);
                      return (
                        <div key={listing._id || idx} style={{ padding: '13px 20px', borderLeft: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center' }}>
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: has ? 'rgba(106,154,106,0.2)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {has ? <FiCheck style={{ color: '#8BCF8B', fontSize: '12px' }} /> : <FiMinus style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px' }} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {/* Tags */}
            {selected.some(l => l.tags?.length > 0) && (
              <div style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', overflow: 'hidden', marginBottom: '14px' }}>
                <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)' }}>
                  <h3 style={{ margin: 0, fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1rem' }}>🏷️ Tags</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: `220px repeat(${selected.length}, 1fr)` }}>
                  <div />
                  {selected.map((listing, idx) => (
                    <div key={listing._id || idx} style={{ padding: '16px 20px', borderLeft: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {listing.tags?.map(tag => (
                        <span key={tag} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', padding: '3px 10px', borderRadius: '100px', fontSize: '11px', color: 'rgba(255,255,255,0.55)' }}>{tag}</span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Verdict — already dark, keep as-is just update text colors */}
            <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px' }}>
              <h3 style={{ margin: '0 0 1.5rem', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.1rem' }}>Odyssey's Verdict</h3>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${selected.length}, 1fr)`, gap: '14px' }}>
                {selected.map((listing, idx) => {
                  const scores = getScore(listing);
                  const total = scores.value + scores.rating + scores.capacity;
                  const isWinner = total === maxTotal;
                  return (
                    <motion.div key={listing._id || idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                      style={{ background: isWinner ? 'rgba(201,169,110,0.15)' : 'rgba(255,255,255,0.05)', border: `1px solid ${isWinner ? 'rgba(201,169,110,0.4)' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', padding: '20px' }}>
                      {isWinner && <div style={{ fontSize: '11px', fontWeight: '800', color: '#C9A96E', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>🏆 Best Overall</div>}
                      <p style={{ margin: '0 0 14px', fontWeight: '600', color: '#FFFFFF', fontSize: '14px', fontFamily: 'Syne, serif', lineHeight: 1.3 }}>{listing.title}</p>
                      <div style={{ marginBottom: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)', textAlign: 'right' }}>Score: {total}/9</div>
                      {[
                        { label: 'Value for Money', score: scores.value, icon: '💰' },
                        { label: 'Guest Rating', score: scores.rating, icon: '⭐' },
                        { label: 'Capacity', score: scores.capacity, icon: '👥' },
                      ].map(s => (
                        <div key={s.label} style={{ marginBottom: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{s.icon} {s.label}</span>
                            <span style={{ fontSize: '12px', color: '#C9A96E', fontWeight: '700' }}>{s.score}/3</span>
                          </div>
                          <div style={{ height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${(s.score / 3) * 100}%` }} transition={{ duration: 0.6, delay: idx * 0.1 }}
                              style={{ height: '100%', background: s.score === 3 ? '#C9A96E' : s.score === 2 ? '#8BAF8B' : '#6A7AAA', borderRadius: '3px' }} />
                          </div>
                        </div>
                      ))}
                      <motion.button whileHover={{ scale: 1.03, background: isWinner ? '#D4B480' : 'rgba(255,255,255,0.15)' }} whileTap={{ scale: 0.97 }}
                        onClick={() => navigate(`/listing/${listing._id}`)}
                        style={{ width: '100%', marginTop: '4px', padding: '11px', background: isWinner ? '#C9A96E' : 'rgba(255,255,255,0.08)', color: isWinner ? '#2C2C2C' : '#FFFFFF', border: `1px solid ${isWinner ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`, borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                        {isWinner ? '🏆 Book This →' : 'View Listing →'}
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Picker Modal */}
      <AnimatePresence>
        {showPicker && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowPicker(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', zIndex: 200 }} />
            <motion.div initial={{ opacity: 0, scale: 0.93, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              style={{ position: 'fixed', top:'6%', left: '27%', transform: 'translateX(-50%)', background: 'rgba(20,15,10,0.95)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '28px', width: 'calc(100% - 3rem)', maxWidth: '580px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', gap: '16px', zIndex: 201, boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}
              onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.3rem', color: '#FFFFFF' }}>
                  {pickerSlot === 'add' ? '+ Add listing' : '↔ Swap listing'}
                </h3>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setShowPicker(false)}
                  style={{ background: 'rgba(255,255,255,0.1)', border: 'none', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                  <FiX size={16} />
                </motion.button>
              </div>
              <div style={{ position: 'relative' }}>
                <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', fontSize: '15px' }} />
                <input type="text" placeholder="Search by name or city..." value={pickerSearch} onChange={e => setPickerSearch(e.target.value)} autoFocus
                  style={{ width: '100%', padding: '12px 12px 12px 42px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', outline: 'none', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF', background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['All','Stay','Experience','Service','Package'].map(t => (
                  <motion.button key={t} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setPickerType(t)}
                    style={{ padding: '6px 14px', borderRadius: '100px', border: `1px solid ${pickerType === t ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)'}`, background: pickerType === t ? 'rgba(201,169,110,0.15)' : 'transparent', color: pickerType === t ? '#C9A96E' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s' }}>
                    {t}
                  </motion.button>
                ))}
              </div>
              <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '2px' }}>
                {pickerFiltered.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.35)', fontSize: '14px' }}>No listings found</div>
                ) : pickerFiltered.map(listing => {
                  const typeColor = TYPE_COLORS[listing.type] || TYPE_COLORS.Stay;
                  const img = listing.images?.[0] || '';
                  return (
                    <motion.div key={listing._id} whileHover={{ background: 'rgba(255,255,255,0.06)' }} whileTap={{ scale: 0.98 }}
                      onClick={() => pickListing(listing)}
                      style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '12px 14px', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.15s' }}>
                      <div style={{ width: '64px', height: '52px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, background: 'rgba(255,255,255,0.08)' }}>
                        <img src={img} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                          <span style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', background: typeColor.bg, color: typeColor.text, padding: '2px 8px', borderRadius: '100px' }}>{listing.type}</span>
                          {listing.featured && <span style={{ fontSize: '10px', color: '#C9A96E', fontWeight: '700' }}>⭐</span>}
                        </div>
                        <p style={{ margin: 0, fontWeight: '600', color: '#FFFFFF', fontSize: '13px', fontFamily: 'Syne, serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{listing.title}</p>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.45)', fontSize: '11px' }}>{listing.city}, {listing.country} · ⭐ {listing.rating}</p>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{ margin: 0, fontWeight: '700', color: '#FFFFFF', fontSize: '14px', fontFamily: 'Syne, serif' }}>₹{listing.price?.toLocaleString()}</p>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>/ {listing.priceUnit}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}