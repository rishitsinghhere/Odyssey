import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMapPin, FiStar, FiArrowRight, FiSliders, FiX, FiChevronDown } from 'react-icons/fi';
import { listingAPI } from '../services/api';
import toast from 'react-hot-toast';

const TYPES = ['All', 'Stays', 'Experiences', 'Services', 'Packages'];
const TYPE_MAP = { Stays: 'Stay', Experiences: 'Experience', Services: 'Service', Packages: 'Package' };

const TYPE_COLORS = {
  Stay:       { bg: 'rgba(201,169,110,0.2)', text: '#C9A96E', border: 'rgba(201,169,110,0.3)' },
  Experience: { bg: 'rgba(106,154,106,0.2)', text: '#8BCF8B', border: 'rgba(106,154,106,0.3)' },
  Service:    { bg: 'rgba(106,122,170,0.2)', text: '#9BAAD0', border: 'rgba(106,122,170,0.3)' },
  Package:    { bg: 'rgba(170,106,106,0.2)', text: '#D09090', border: 'rgba(170,106,106,0.3)' },
};

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-low',   label: 'Price: Low to High' },
  { value: 'price-high',  label: 'Price: High to Low' },
  { value: 'rating',      label: 'Top Rated' },
];

const G = {
  card:   { background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)' },
  cardMd: { background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)' },
  input:  { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#FFFFFF' },
  sep:    'rgba(255,255,255,0.10)',
};

export default function Explore() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [listings, setListings]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState(searchParams.get('city') || '');
  const [activeType, setActiveType]   = useState('All');
  const [maxPrice, setMaxPrice]       = useState(300000);
  const [sortBy, setSortBy]           = useState('recommended');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compareList, setCompareList] = useState([]);
  const [activeCountry, setActiveCountry] = useState('All');

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const res = await listingAPI.getAll();
        const raw = res.data?.listings || res.data?.data || res.data || [];
        setListings(Array.isArray(raw) ? raw : []);
      } catch {
        toast.error('Could not load listings');
        setListings([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const countries = ['All', ...new Set(listings.map(l => l.country))].sort();

  const filtered = listings
    .filter(l => {
      const matchType    = activeType === 'All' || l.type === TYPE_MAP[activeType];
      const matchCountry = activeCountry === 'All' || l.country === activeCountry;
      const matchSearch  = !search ||
        l.city?.toLowerCase().includes(search.toLowerCase()) ||
        l.country?.toLowerCase().includes(search.toLowerCase()) ||
        l.title?.toLowerCase().includes(search.toLowerCase()) ||
        l.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchPrice = l.price <= maxPrice;
      return matchType && matchCountry && matchSearch && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low')  return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating')     return (b.rating || 0) - (a.rating || 0);
      if (b.featured !== a.featured) return b.featured ? 1 : -1;
      return (b.rating || 0) - (a.rating || 0);
    });

  const toggleCompare = (listing, e) => {
    e?.stopPropagation();
    const id = listing._id;
    if (compareList.find(l => l._id === id)) {
      setCompareList(prev => prev.filter(l => l._id !== id));
    } else if (compareList.length < 3) {
      setCompareList(prev => [...prev, listing]);
    } else {
      toast.error('You can only compare up to 3 listings');
    }
  };

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '64px' }}>

      {/* ── GLASS PAGE HEADER ── */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '3rem 3rem 2.5rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '8px' }}>Discover</p>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFFFF', margin: 0 }}>
            Explore <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>the world</em>
          </h1>
        </div>
      </div>

      {/* ── STICKY SEARCH & FILTERS ── */}
      <div style={{ ...G.card, borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none', padding: '1.25rem 3rem', position: 'sticky', top: '64px', zIndex: 40 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>

          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <FiSearch style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', fontSize: '15px' }} />
            <input
              type="text" placeholder="Search stays, destinations, listings..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '11px 16px 11px 44px', ...G.input, borderRadius: '100px', fontSize: '14px', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' }}
            />
            {search && (
              <button onClick={() => setSearch('')}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', padding: 0 }}>
                <FiX size={14} />
              </button>
            )}
          </div>

          {/* Type pills */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {TYPES.map(type => (
              <motion.button key={type} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => setActiveType(type)}
                style={{ padding: '9px 18px', borderRadius: '100px', border: `1px solid ${activeType === type ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.18)'}`, background: activeType === type ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeType === type ? '#FFFFFF' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: activeType === type ? '600' : '400', backdropFilter: 'blur(8px)', transition: 'all 0.2s' }}>
                {type}
              </motion.button>
            ))}
          </div>

          {/* Sort */}
       
<div style={{ position: 'relative' }}>
  <select value={sortBy} onChange={e => setSortBy(e.target.value)}
    style={{
      padding: '10px 36px 10px 16px',
      background: 'rgba(255,255,255,0.08)',
      border: '1px solid rgba(255,255,255,0.18)',
      borderRadius: '100px',
      fontSize: '13px', cursor: 'pointer',
      fontFamily: 'DM Sans, sans-serif',
      outline: 'none',
      color: '#FFFFFF',
      appearance: 'none',
      WebkitAppearance: 'none',
    }}>
    {SORT_OPTIONS.map(o => (
      <option key={o.value} value={o.value}
        style={{ background: 'rgba(20,15,10,0.98)', color: '#FFFFFF', padding: '8px' }}>
        {o.label}
      </option>
    ))}
  </select>
  {/* Custom arrow */}
  <FiChevronDown size={14} style={{
    position: 'absolute', right: '12px', top: '50%',
    transform: 'translateY(-50%)',
    color: 'rgba(255,255,255,0.6)',
    pointerEvents: 'none',
  }} />
</div>

          {/* Filter toggle */}
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={() => setFiltersOpen(p => !p)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: `1px solid ${filtersOpen ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.18)'}`, borderRadius: '100px', background: filtersOpen ? 'rgba(201,169,110,0.15)' : 'transparent', color: filtersOpen ? '#C9A96E' : 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
            <FiSliders size={14} /> Filters {filtersOpen ? '▲' : '▼'}
          </motion.button>
        </div>

        {/* Expanded filters */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
              <div style={{ maxWidth: '1400px', margin: '1rem auto 0', ...G.cardMd, borderRadius: '20px', padding: '1.5rem 2rem', display: 'flex', gap: '3rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>

                {/* Price */}
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.7)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Max Price: ₹{maxPrice.toLocaleString()}
                  </p>
                  <input type="range" min="1000" max="300000" step="1000"
                    value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}
                    style={{ width: '260px', accentColor: '#C9A96E' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>
                    <span>₹1,000</span><span>₹3,00,000</span>
                  </div>
                </div>

                {/* Country */}
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.7)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Country</p>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', maxWidth: '500px' }}>
                    {countries.map(c => (
                      <motion.button key={c} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        onClick={() => setActiveCountry(c)}
                        style={{ padding: '6px 14px', borderRadius: '100px', border: `1px solid ${activeCountry === c ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)'}`, background: activeCountry === c ? 'rgba(201,169,110,0.15)' : 'transparent', color: activeCountry === c ? '#C9A96E' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: activeCountry === c ? '600' : '400', transition: 'all 0.2s' }}>
                        {c}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Reset */}
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={() => { setMaxPrice(300000); setActiveCountry('All'); setSearch(''); setActiveType('All'); }}
                  style={{ padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', alignSelf: 'flex-end' }}>
                  Reset Filters
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 3rem' }}>

        {/* Results bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
            {loading ? 'Loading...' : <><span style={{ color: '#FFFFFF', fontWeight: '600' }}>{filtered.length}</span> listings found{search && <span> for "<strong style={{ color: '#C9A96E' }}>{search}</strong>"</span>}</>}
          </p>
          {compareList.length > 0 && (
            <motion.button whileHover={{ scale: 1.03, background: '#C9A96E' }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/compare', { state: { listings: compareList } })}
              style={{ background: 'rgba(201,169,110,0.2)', color: '#C9A96E', border: '1px solid rgba(201,169,110,0.4)', padding: '10px 24px', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
              Compare {compareList.length} listings →
            </motion.button>
          )}
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{ ...G.card, borderRadius: '20px', overflow: 'hidden', height: '380px' }} />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '6rem 0' }}>
            <h3 style={{ color: '#FFFFFF', fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.5rem', marginBottom: '8px' }}>No listings found</h3>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '24px' }}>Try adjusting your search or filters</p>
            <motion.button whileHover={{ scale: 1.04, background: '#C9A96E' }} whileTap={{ scale: 0.96 }}
              onClick={() => { setSearch(''); setActiveType('All'); setActiveCountry('All'); setMaxPrice(300000); }}
              style={{ padding: '12px 28px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
              Clear All Filters
            </motion.button>
          </motion.div>
        )}

        {/* Listings grid */}
        {!loading && filtered.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem' }}>
            {filtered.map((listing, i) => {
              const typeColor  = TYPE_COLORS[listing.type] || TYPE_COLORS.Stay;
              const isInCompare = !!compareList.find(l => l._id === listing._id);
              const img = listing.images?.[0] || 'https://images.pexels.com/photos/1287460/pexels-photo-1287460.jpeg?auto=compress&cs=tinysrgb&w=800';

              return (
                <motion.div key={listing._id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ y: -8, boxShadow: '0 28px 56px rgba(0,0,0,0.5)' }}
                  style={{ ...G.card, borderRadius: '20px', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s', border: isInCompare ? '1px solid rgba(201,169,110,0.6)' : G.card.border }}
                >
                  {/* Image */}
                  <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}
                    onClick={() => navigate(`/listing/${listing._id}`)}>
                    <motion.img whileHover={{ scale: 1.06 }} transition={{ duration: 0.5 }}
                      src={img} alt={listing.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.src = 'https://images.pexels.com/photos/1287460/pexels-photo-1287460.jpeg?auto=compress&cs=tinysrgb&w=800'; }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)' }} />

                    {/* Type badge */}
                    <div style={{ position: 'absolute', top: '12px', left: '12px', background: typeColor.bg, color: typeColor.text, border: `1px solid ${typeColor.border}`, backdropFilter: 'blur(8px)', padding: '4px 12px', borderRadius: '100px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {listing.type}
                    </div>

                    {/* Featured badge */}
                    {listing.featured && (
                      <div style={{ position: 'absolute', top: '12px', right: '50px', background: '#C9A96E', color: '#2C2C2C', padding: '4px 10px', borderRadius: '100px', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Featured
                      </div>
                    )}

                    {/* Compare btn */}
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={e => toggleCompare(listing, e)}
                      style={{ position: 'absolute', top: '12px', right: '12px', background: isInCompare ? '#C9A96E' : 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: `1px solid ${isInCompare ? '#C9A96E' : 'rgba(255,255,255,0.25)'}`, width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: isInCompare ? '#2C2C2C' : '#FFFFFF', transition: 'all 0.2s' }}
                      title={isInCompare ? 'Remove from compare' : 'Add to compare'}>
                      {isInCompare ? '✓' : '⊕'}
                    </motion.button>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '20px' }} onClick={() => navigate(`/listing/${listing._id}`)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '500', color: '#FFFFFF', fontFamily: 'Syne, serif', lineHeight: 1.3, flex: 1, marginRight: '12px' }}>
                        {listing.title}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
                        <FiStar style={{ color: '#C9A96E', fontSize: '11px' }} />
                        <span style={{ fontSize: '13px', color: '#FFFFFF', fontWeight: '600' }}>{listing.rating}</span>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>({listing.reviewCount})</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '14px' }}>
                      <FiMapPin style={{ color: '#C9A96E', fontSize: '11px' }} />
                      <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)' }}>{listing.city}, {listing.country}</span>
                    </div>

                    {/* Tags */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                      {listing.tags?.slice(0, 3).map(tag => (
                        <span key={tag} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', padding: '3px 10px', borderRadius: '100px', fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Price + CTA */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
                      <div>
                        <span style={{ fontSize: '20px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>₹{listing.price.toLocaleString()}</span>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}> / {listing.priceUnit}</span>
                      </div>
                      <motion.button whileHover={{ background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', padding: '8px 18px', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                        View <FiArrowRight size={12} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── COMPARE FLOATING BAR ── */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
            style={{ position: 'fixed', bottom: '2rem', left: 0, right: 0, margin: '0 auto', width: 'fit-content', background: 'rgba(20,15,10,0.9)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', color: '#F5F0E8', borderRadius: '100px', padding: '14px 28px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.12)', zIndex: 100, fontFamily: 'DM Sans, sans-serif' }}>
            <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>
              {compareList.length} listing{compareList.length > 1 ? 's' : ''} selected
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {compareList.map(l => (
                <div key={l._id} style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: '100px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', color: '#FFFFFF' }}>
                  {l.title.split(' ').slice(0, 2).join(' ')}
                  <button onClick={() => toggleCompare(l)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: 0 }}>
                    <FiX size={12} />
                  </button>
                </div>
              ))}
            </div>
            <motion.button whileHover={{ background: '#D4B480' }} whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/compare', { state: { listings: compareList } })}
              style={{ background: '#C9A96E', color: '#2C2C2C', border: 'none', padding: '8px 20px', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
              Compare Now →
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}