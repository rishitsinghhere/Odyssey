import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiX, FiMapPin, FiStar, FiHeart, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TYPE_COLORS = {
  Stay:       { bg: 'rgba(201,169,110,0.15)', text: '#C9A96E' },
  Experience: { bg: 'rgba(106,154,106,0.15)', text: '#8BCF8B' },
  Service:    { bg: 'rgba(106,122,170,0.15)', text: '#9BAAD0' },
  Package:    { bg: 'rgba(170,106,106,0.15)', text: '#D09090' },
};

const WISHLIST_STORAGE_KEY = 'odyssey_wishlists';

export default function Wishlist() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [wishlists,   setWishlists]   = useState([]);
  const [activeListId,setActiveListId]= useState(null);
  const [showNewList, setShowNewList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [view,        setView]        = useState('grid');
  const [loading,     setLoading]     = useState(true);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setWishlists(parsed);
        if (parsed.length > 0) setActiveListId(parsed[0].id);
      } catch {}
    }
    setLoading(false);
  }, []);

  const save = (updated) => {
    setWishlists(updated);
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(updated));
  };

  const createList = () => {
    if (!newListName.trim()) return toast.error('Please enter a name');
    const newList = {
      id:        Date.now().toString(),
      name:      newListName.trim(),
      coverImg:  '',
      items:     [],
      createdAt: new Date().toISOString(),
    };
    const updated = [...wishlists, newList];
    save(updated);
    setActiveListId(newList.id);
    setNewListName('');
    setShowNewList(false);
    toast.success(`"${newList.name}" created!`);
  };

  const deleteList = (listId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this wishlist?')) return;
    const remaining = wishlists.filter(w => w.id !== listId);
    save(remaining);
    if (activeListId === listId) setActiveListId(remaining[0]?.id || null);
    toast.success('Wishlist deleted');
  };

  const removeItem = (itemId) => {
    const updated = wishlists.map(w =>
      w.id === activeListId ? { ...w, items: w.items.filter(i => (i._id || i.id) !== itemId) } : w
    );
    save(updated);
    toast.success('Removed from wishlist');
  };

  const activeList = wishlists.find(w => w.id === activeListId) || null;

  if (loading) return (
    <div style={{ minHeight: '100vh', paddingTop: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{ width: '32px', height: '32px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#C9A96E', borderRadius: '50%', margin: '0 auto 12px' }} />
        <p style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'DM Sans, sans-serif' }}>Loading wishlists...</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '64px' }}>

      {/* HEADER */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '2.5rem 3rem' }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto' }}>
          <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '8px' }}>Your Collections</p>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFFFF', margin: 0 }}>
            Wishlists <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>& Saved</em>
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem', display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem', alignItems: 'start' }}>

        {/* SIDEBAR */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>
              My Lists ({wishlists.length})
            </h2>
            <motion.button whileHover={{ scale: 1.05, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewList(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
              <FiPlus size={13} /> New List
            </motion.button>
          </div>

          {/* New list form */}
          <AnimatePresence>
            {showNewList && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '12px' }}>
                <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '18px', padding: '16px' }}>
                  <input type="text" placeholder="Wishlist name..." value={newListName} onChange={e => setNewListName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && createList()} autoFocus
                    style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', fontSize: '14px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', outline: 'none', marginBottom: '10px', boxSizing: 'border-box' }} />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <motion.button whileHover={{ scale: 1.03, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.97 }} onClick={createList}
                      style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                      Create
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => { setShowNewList(false); setNewListName(''); }}
                      style={{ padding: '10px 14px', background: 'none', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif' }}>
                      Cancel
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Wishlist cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {wishlists.map(list => {
              const isActive = activeListId === list.id;
              const cover    = list.coverImg || list.items?.[0]?.images?.[0] || 'https://images.pexels.com/photos/34036475/pexels-photo-34036475.jpeg?auto=compress&cs=tinysrgb&w=400';
              return (
                <motion.div key={list.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveListId(list.id)}
                  style={{ background: isActive ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.07)', border: `1px solid ${isActive ? 'rgba(201,169,110,0.5)' : 'rgba(255,255,255,0.12)'}`, backdropFilter: 'blur(20px)', borderRadius: '18px', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.2s', boxShadow: isActive ? '0 8px 24px rgba(0,0,0,0.3)' : 'none' }}>
                  <div style={{ position: 'relative', height: '80px', overflow: 'hidden' }}>
                    <img src={cover} alt={list.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.pexels.com/photos/34036475/pexels-photo-34036475.jpeg?auto=compress&cs=tinysrgb&w=400'; }} />
                    <div style={{ position: 'absolute', inset: 0, background: isActive ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.25)' }} />
                    <motion.button whileHover={{ scale: 1.1 }} onClick={e => deleteList(list.id, e)}
                      style={{ position: 'absolute', top: '7px', right: '7px', background: 'rgba(0,0,0,0.5)', border: 'none', width: '24px', height: '24px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                      <FiX size={11} />
                    </motion.button>
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    <p style={{ margin: '0 0 4px', fontWeight: '600', fontSize: '14px', color: '#FFFFFF', fontFamily: 'Syne, serif' }}>{list.name}</p>
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{list.items.length} saved</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.button whileHover={{ borderColor: '#C9A96E', color: '#C9A96E' }} whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/explore')}
            style={{ width: '100%', marginTop: '14px', padding: '14px', background: 'none', border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '16px', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
            <FiPlus size={13} /> Browse & Save Listings
          </motion.button>

          {!user && (
            <div style={{ marginTop: '14px', background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '14px', padding: '14px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.6' }}>🔒 Sign in to sync wishlists across devices</p>
              <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }}
                onClick={() => navigate('/login')}
                style={{ padding: '8px 20px', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                Sign In
              </motion.button>
            </div>
          )}
        </div>

        {/* MAIN CONTENT */}
        <div>
          {wishlists.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>🏷️</div>
              </motion.div>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', color: '#FFFFFF', fontSize: '2rem', marginBottom: '12px' }}>No wishlists yet</h2>
              <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '2rem', fontSize: '15px', maxWidth: '360px', lineHeight: 1.7 }}>
                Create a wishlist to organise your favourite stays, experiences and packages.
              </p>
              <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }}
                onClick={() => setShowNewList(true)}
                style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', padding: '14px 32px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', backdropFilter: 'blur(8px)' }}>
                <FiPlus size={15} /> Create Your First Wishlist
              </motion.button>
            </motion.div>
          ) : !activeList ? null : (
            <div>
              {/* Wishlist banner */}
              <div style={{ position: 'relative', height: '200px', borderRadius: '24px', overflow: 'hidden', marginBottom: '1.5rem', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                <img src={activeList.coverImg || activeList.items?.[0]?.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=800'}
                  alt={activeList.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.75), rgba(0,0,0,0.25))' }} />
                <div style={{ position: 'absolute', inset: 0, padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <div>
                      <h1 style={{ margin: 0, color: '#FFFFFF', fontSize: '2rem', fontFamily: 'Syne, serif', fontWeight: '400' }}>{activeList.name}</h1>
                      <p style={{ margin: '6px 0 0', color: 'rgba(255,255,255,0.65)', fontSize: '14px' }}>
                        {activeList.items.length} listing{activeList.items.length !== 1 ? 's' : ''} saved
                      </p>
                    </div>
                    {/* Grid / List toggle */}
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '4px', gap: '4px' }}>
                      {['grid', 'list'].map(v => (
                        <motion.button key={v} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setView(v)}
                          style={{ padding: '6px 14px', borderRadius: '100px', border: 'none', background: view === v ? 'rgba(255,255,255,0.9)' : 'transparent', color: view === v ? '#2C2C2C' : 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                          {v === 'grid' ? '⊞ Grid' : '☰ List'}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Empty */}
              {activeList.items.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '20px', padding: '4rem', textAlign: 'center' }}>
                  <FiHeart size={40} color="rgba(255,255,255,0.2)" style={{ marginBottom: '1rem' }} />
                  <h3 style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'Syne, serif', fontWeight: '400', marginBottom: '8px', fontSize: '1.3rem' }}>This wishlist is empty</h3>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginBottom: '1.5rem' }}>Browse listings and tap ♡ to save them here</p>
                  <motion.button whileHover={{ scale: 1.04, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                    style={{ background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', padding: '12px 28px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
                    Explore Listings
                  </motion.button>
                </motion.div>
              ) : view === 'grid' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                  <AnimatePresence>
                    {activeList.items.map((item, i) => {
                      const typeColor = TYPE_COLORS[item.type] || TYPE_COLORS.Stay;
                      const img = item.images?.[0] || item.img || 'https://images.pexels.com/photos/34036475/pexels-photo-34036475.jpeg?auto=compress&cs=tinysrgb&w=400';
                      return (
                        <motion.div key={item._id || item.id}
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }}
                          whileHover={{ y: -6, boxShadow: '0 20px 48px rgba(0,0,0,0.5)' }}
                          style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '20px', overflow: 'hidden', transition: 'all 0.3s' }}>
                          <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                            <motion.img whileHover={{ scale: 1.06 }} transition={{ duration: 0.5 }}
                              src={img} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={e => { e.target.src = 'https://images.pexels.com/photos/34036475/pexels-photo-34036475.jpeg?auto=compress&cs=tinysrgb&w=400'; }} />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent 60%)' }} />
                            <span style={{ position: 'absolute', top: '12px', left: '12px', background: typeColor.bg, color: typeColor.text, padding: '3px 12px', borderRadius: '100px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}>{item.type}</span>
                            <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }}
                              onClick={() => removeItem(item._id || item.id)}
                              style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                              <FiHeart size={14} fill="#FFFFFF" />
                            </motion.button>
                          </div>
                          <div style={{ padding: '16px 20px 20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                              <h3 style={{ margin: 0, fontSize: '15px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500', flex: 1, marginRight: '8px', lineHeight: 1.3 }}>{item.title}</h3>
                              {item.rating && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
                                  <FiStar style={{ color: '#C9A96E', fontSize: '11px' }} />
                                  <span style={{ fontSize: '13px', color: '#FFFFFF', fontWeight: '600' }}>{item.rating}</span>
                                </div>
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '14px' }}>
                              <FiMapPin style={{ color: '#C9A96E', fontSize: '11px' }} />
                              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)' }}>{item.city}, {item.country}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
                              <div>
                                <span style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>₹{item.price?.toLocaleString()}</span>
                                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}> / {item.priceUnit}</span>
                              </div>
                              <motion.button whileHover={{ scale: 1.05, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.95 }}
                                onClick={() => navigate(`/listing/${item._id || item.id}`)}
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', padding: '8px 16px', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                                View <FiArrowRight size={11} />
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              ) : (
                /* List view */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <AnimatePresence>
                    {activeList.items.map((item, i) => {
                      const typeColor = TYPE_COLORS[item.type] || TYPE_COLORS.Stay;
                      const img = item.images?.[0] || item.img || 'https://images.pexels.com/photos/34036475/pexels-photo-34036475.jpeg?auto=compress&cs=tinysrgb&w=400';
                      return (
                        <motion.div key={item._id || item.id}
                          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: i * 0.04 }}
                          whileHover={{ x: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
                          style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '14px 18px', display: 'flex', gap: '16px', alignItems: 'center', transition: 'all 0.2s' }}>
                          <img src={img} alt={item.title} style={{ width: '88px', height: '72px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }} onError={e => { e.target.src = 'https://images.pexels.com/photos/34036475/pexels-photo-34036475.jpeg?auto=compress&cs=tinysrgb&w=400'; }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ fontSize: '10px', fontWeight: '600', textTransform: 'uppercase', background: typeColor.bg, color: typeColor.text, padding: '2px 8px', borderRadius: '100px', display: 'inline-block', marginBottom: '5px' }}>{item.type}</span>
                            <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500', lineHeight: 1.3 }}>{item.title}</h3>
                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                              <FiMapPin size={10} /> {item.city}, {item.country}
                            </span>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <p style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>
                              ₹{item.price?.toLocaleString()}<span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontFamily: 'DM Sans, sans-serif', fontWeight: '400' }}> / {item.priceUnit}</span>
                            </p>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                              <motion.button whileHover={{ scale: 1.05, borderColor: '#D09090', color: '#D09090' }} whileTap={{ scale: 0.95 }}
                                onClick={() => removeItem(item._id || item.id)}
                                style={{ padding: '6px 12px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', background: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.55)', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                                Remove
                              </motion.button>
                              <motion.button whileHover={{ scale: 1.05, background: '#C9A96E', color: '#2C2C2C' }} whileTap={{ scale: 0.95 }}
                                onClick={() => navigate(`/listing/${item._id || item.id}`)}
                                style={{ padding: '6px 14px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', background: 'rgba(255,255,255,0.1)', cursor: 'pointer', color: '#FFFFFF', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
                                View <FiArrowRight size={11} />
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
