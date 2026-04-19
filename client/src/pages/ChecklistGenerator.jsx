import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiPlus, FiTrash2, FiDownload, FiRefreshCw, FiMapPin, FiCalendar, FiUsers } from 'react-icons/fi';
import { tripsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DESTINATION_PRESETS = {
  beach: {
    label: '🏖️ Beach / Coastal',
    categories: {
      documents: ['Passport / ID', 'Travel insurance', 'Hotel booking confirmation', 'Flight tickets', 'Emergency contacts'],
      clothing: ['Swimwear (2-3 sets)', 'Light cotton clothes', 'Sun hat / cap', 'Sunglasses', 'Flip flops', 'Evening wear', 'Light jacket for evenings'],
      toiletries: ['Sunscreen SPF 50+', 'After-sun lotion', 'Insect repellent', 'Shampoo & conditioner', 'Moisturiser', 'Lip balm with SPF'],
      electronics: ['Phone & charger', 'Portable power bank', 'Waterproof phone case', 'Camera', 'Universal adapter'],
      health: ['First aid kit', 'Seasickness tablets', 'Antihistamines', 'Pain relievers', 'Prescription medication'],
      misc: ['Beach towel', 'Snorkeling gear', 'Reusable water bottle', 'Travel pillow', 'Books / Kindle'],
    },
  },
  mountains: {
    label: '🏔️ Mountains / Trekking',
    categories: {
      documents: ['Passport / ID', 'Travel insurance', 'Trekking permits', 'Hotel booking confirmation', 'Emergency contacts', 'Medical certificate'],
      clothing: ['Thermal innerwear', 'Fleece jacket', 'Waterproof jacket', 'Trekking pants', 'Wool socks (3+ pairs)', 'Trekking boots', 'Gloves & beanie', 'Gaiters'],
      toiletries: ['Sunscreen SPF 50+', 'Lip balm', 'Wet wipes', 'Hand sanitizer', 'Biodegradable soap'],
      electronics: ['Phone & charger', 'Portable power bank', 'Headlamp + extra batteries', 'Camera', 'GPS device / offline maps'],
      health: ['First aid kit', 'Altitude sickness medicine', 'Pain relievers', 'Blister pads', 'Energy bars & ORS', 'Prescription medication'],
      misc: ['Trekking poles', 'Sleeping bag', 'Backpack rain cover', 'Reusable water bottle', 'Water purification tablets', 'Whistle & compass'],
    },
  },
  city: {
    label: '🏙️ City / Urban',
    categories: {
      documents: ['Passport / ID', 'Travel insurance', 'Hotel booking confirmation', 'Flight tickets', 'City transport card', 'Emergency contacts'],
      clothing: ['Comfortable walking shoes', 'Smart casual outfits', 'Light jacket', 'Formal outfit (if needed)', 'Comfortable jeans', 'Accessories'],
      toiletries: ['Deodorant', 'Shampoo & conditioner', 'Face wash', 'Moisturiser', 'Perfume / cologne'],
      electronics: ['Phone & charger', 'Laptop & charger', 'Portable power bank', 'Earphones', 'Universal adapter', 'Camera'],
      health: ['Pain relievers', 'Antacids', 'Band-aids', 'Prescription medication'],
      misc: ['Day backpack', 'Reusable shopping bag', 'Umbrella', 'Travel guide / maps', 'Lock for luggage'],
    },
  },
  heritage: {
    label: '🏛️ Heritage / Cultural',
    categories: {
      documents: ['Passport / ID', 'Travel insurance', 'Booking confirmations', 'Heritage site entry passes', 'Emergency contacts'],
      clothing: ['Modest clothing (covered shoulders/knees)', 'Comfortable walking shoes', 'Scarf / dupatta', 'Light cotton clothes', 'Hat / cap'],
      toiletries: ['Sunscreen', 'Hand sanitizer', 'Wet wipes', 'Mosquito repellent', 'Basic toiletries'],
      electronics: ['Phone & charger', 'Camera with extra memory', 'Portable power bank', 'Universal adapter'],
      health: ['First aid kit', 'Stomach medicine', 'Pain relievers', 'Prescription medication', 'Rehydration salts'],
      misc: ['Guidebook', 'Reusable water bottle', 'Small daypack', 'Notebook for journaling', 'Local currency cash'],
    },
  },
  jungle: {
    label: '🌿 Jungle / Nature',
    categories: {
      documents: ['Passport / ID', 'Travel insurance', 'Safari / tour bookings', 'Vaccination certificates', 'Emergency contacts'],
      clothing: ['Full sleeve shirts (neutral colors)', 'Trekking pants', 'Waterproof jacket', 'Sturdy closed-toe shoes', 'Gaiters', 'Wide brim hat'],
      toiletries: ['Strong insect repellent (DEET)', 'Sunscreen', 'Biodegradable soap', 'Hand sanitizer', 'Wet wipes'],
      electronics: ['Phone & charger', 'Portable power bank', 'Camera with zoom lens', 'Binoculars', 'Headlamp'],
      health: ['Malaria tablets', 'First aid kit', 'Antihistamines', 'Anti-diarrhea medicine', 'Prescription medication', 'Rehydration salts'],
      misc: ['Water purification tablets', 'Reusable water bottle', 'Waterproof bag', 'Trekking poles', 'Whistle'],
    },
  },
};

const CATEGORY_META = {
  documents:  { icon: '📄', color: '#6A7AAA' },
  clothing:   { icon: '👗', color: '#AA6A6A' },
  toiletries: { icon: '🧴', color: '#6A9A6A' },
  electronics:{ icon: '🔌', color: '#C9A96E' },
  health:     { icon: '💊', color: '#AA8A6A' },
  misc:       { icon: '📌', color: '#8B7355' },
};

export default function ChecklistGenerator() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [step,        setStep]        = useState(0);
  const [destination, setDestination] = useState('');
  const [tripType,    setTripType]    = useState('');
  const [duration,    setDuration]    = useState(3);
  const [travelers,   setTravelers]   = useState(1);
  const [checklist,   setChecklist]   = useState({});
  const [newItems,    setNewItems]    = useState({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [generatingAnimation, setGeneratingAnimation] = useState(false);
  const [saving,      setSaving]      = useState(false);

  // Read destination from URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dest = params.get('destination');
    if (dest) {
      setDestination(dest);
      setTimeout(() => toast.success(`Planning your trip to ${dest}! Select a trip type to generate your checklist 🧳`, { duration: 4000 }), 500);
    }
  }, []);

  const generateChecklist = async () => {
    if (!tripType) return;
    setGeneratingAnimation(true);
    await new Promise(r => setTimeout(r, 1200));
    const preset = DESTINATION_PRESETS[tripType];
    const generated = {};
    Object.entries(preset.categories).forEach(([cat, items]) => {
      generated[cat] = items.map((item, i) => ({ id: `${cat}-${i}`, text: item, checked: false, custom: false }));
    });
    if (duration > 7) {
      generated.clothing = [...(generated.clothing || []), { id: 'clothing-extra', text: 'Extra set of clothes', checked: false, custom: false }];
      generated.misc     = [...(generated.misc     || []), { id: 'misc-laundry',   text: 'Laundry bag',          checked: false, custom: false }];
    }
    if (travelers > 2) {
      generated.misc = [...(generated.misc || []), { id: 'misc-group', text: 'Group activity bookings', checked: false, custom: false }];
    }
    setChecklist(generated);
    setGeneratingAnimation(false);
    setStep(1);
  };

  // ── SAVE TO MY TRIPS ──────────────────────────────────────
  const saveToTrips = async () => {
    if (!user) {
      toast.error('Please sign in to save to My Trips');
      return;
    }

    setSaving(true);
    try {
      const flat = Object.entries(checklist).flatMap(([cat, items]) =>
        items.map(item => ({ id: item.id, text: item.text, checked: item.checked, category: cat }))
      );

      await tripsAPI.saveChecklist(flat);

      // Show success toast with a clear message
      toast.success('Checklist saved to My Trips!', {
        duration: 4000,
        style: {
          background: 'rgba(15,12,8,0.95)',
          color: '#FFFFFF',
          border: '1px solid rgba(201,169,110,0.4)',
          borderRadius: '12px',
          fontFamily: 'DM Sans, sans-serif',
        },
        icon: '🧳',
      });
    } catch (err) {
      console.error('Save checklist error:', err);
      toast.error(err.response?.data?.message || 'Could not save checklist. Please try again.', {
        duration: 4000,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleItem = (cat, id) => {
    setChecklist(prev => ({
      ...prev,
      [cat]: prev[cat].map(item => item.id === id ? { ...item, checked: !item.checked } : item),
    }));
  };

  const deleteItem = (cat, id) => {
    setChecklist(prev => ({ ...prev, [cat]: prev[cat].filter(item => item.id !== id) }));
  };

  const addItem = (cat) => {
    const text = newItems[cat]?.trim();
    if (!text) return;
    setChecklist(prev => ({
      ...prev,
      [cat]: [...(prev[cat] || []), { id: `${cat}-custom-${Date.now()}`, text, checked: false, custom: true }],
    }));
    setNewItems(prev => ({ ...prev, [cat]: '' }));
  };

  const resetChecklist = () => { setStep(0); setChecklist({}); setTripType(''); setDestination(''); };

  const allItems = Object.values(checklist).flat();
  const checkedItems = allItems.filter(i => i.checked);
  const progress = allItems.length > 0 ? (checkedItems.length / allItems.length) * 100 : 0;

  const categories = Object.keys(checklist);
  const displayCategories = activeCategory === 'all' ? categories : [activeCategory];

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* HEADER */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '4rem 4rem 3rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)' }} />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Smart Tool</p>
            <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3.5rem)', color: '#FFFFFF', marginBottom: '12px', lineHeight: 1.1 }}>
              Travel Checklist<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Generator</em>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', maxWidth: '480px', margin: 0 }}>
              Get a personalised packing list based on your destination type, trip duration, and group size.
            </p>
          </motion.div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>
        <AnimatePresence mode="wait">

          {/* STEP 0 — SETUP */}
          {step === 0 && (
            <motion.div key="setup" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Destination */}
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                    <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '16px' }}>📍 Where are you going?</h3>
                    <div style={{ position: 'relative', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: '14px', background: 'rgba(255,255,255,0.08)' }}>
                      <FiMapPin style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#C9A96E' }} />
                      <input type="text" placeholder="e.g. Goa, Manali, Rajasthan..." value={destination} onChange={e => setDestination(e.target.value)}
                        style={{ width: '100%', padding: '14px 14px 14px 44px', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', borderRadius: '14px', boxSizing: 'border-box' }} />
                    </div>
                  </div>

                  {/* Duration & Travelers */}
                  <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                    <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '20px' }}>🗓️ Trip Details</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {[
                        { label: 'Duration (days)', value: duration,  setter: setDuration,  min: 1, max: 30, icon: <FiCalendar size={14} /> },
                        { label: 'Travelers',       value: travelers,  setter: setTravelers, min: 1, max: 20, icon: <FiUsers size={14} /> },
                      ].map((item, i) => (
                        <div key={i}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>{item.icon} {item.label}</span>
                            <span style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>{item.value}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => item.setter(p => Math.max(item.min, p - 1))}
                              style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>−</motion.button>
                            <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                              <motion.div animate={{ width: `${((item.value - item.min) / (item.max - item.min)) * 100}%` }}
                                style={{ height: '100%', background: '#C9A96E', borderRadius: '3px' }} />
                            </div>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => item.setter(p => Math.min(item.max, p + 1))}
                              style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>+</motion.button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Trip Type */}
                <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '20px' }}>🧳 What kind of trip?</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {Object.entries(DESTINATION_PRESETS).map(([key, preset], i) => (
                      <motion.div key={key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                        whileHover={{ x: 4 }} onClick={() => setTripType(key)}
                        style={{ padding: '16px 20px', borderRadius: '14px', border: `1.5px solid ${tripType === key ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.12)'}`, background: tripType === key ? 'rgba(201,169,110,0.15)' : 'rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '15px', color: tripType === key ? '#C9A96E' : 'rgba(255,255,255,0.8)', fontWeight: tripType === key ? '600' : '400' }}>{preset.label}</span>
                        {tripType === key && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                            style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FiCheck size={12} color="#2C2C2C" />
                          </motion.div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                  <motion.button whileHover={{ scale: tripType ? 1.02 : 1, background: tripType ? '#D4B480' : undefined }} whileTap={{ scale: tripType ? 0.98 : 1 }}
                    onClick={generateChecklist} disabled={!tripType || generatingAnimation}
                    style={{ width: '100%', marginTop: '20px', padding: '16px', borderRadius: '14px', background: tripType ? '#C9A96E' : 'rgba(255,255,255,0.08)', color: tripType ? '#2C2C2C' : 'rgba(255,255,255,0.3)', border: 'none', fontSize: '15px', fontWeight: '700', cursor: tripType ? 'pointer' : 'not-allowed', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: 'background 0.25s' }}>
                    {generatingAnimation ? (
                      <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '18px', height: '18px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#2C2C2C', borderRadius: '50%' }} /> Generating...</>
                    ) : <>✨ Generate My Checklist</>}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 1 — CHECKLIST */}
          {step === 1 && (
            <motion.div key="checklist-view" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>

              {/* Top bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.8rem', color: '#FFFFFF', marginBottom: '4px' }}>
                    {destination ? `${destination} Checklist` : `${DESTINATION_PRESETS[tripType]?.label} Checklist`}
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
                    {duration} days · {travelers} traveler{travelers > 1 ? 's' : ''} · {checkedItems.length}/{allItems.length} packed
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={resetChecklist}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                    <FiRefreshCw size={14} /> Start Over
                  </motion.button>

                  {/* Export */}
                  <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      const text = Object.entries(checklist).map(([cat, items]) =>
                        `${cat.toUpperCase()}\n${items.map(i => `${i.checked ? '✅' : '☐'} ${i.text}`).join('\n')}`
                      ).join('\n\n');
                      const blob = new Blob([`ODYSSEY TRAVEL CHECKLIST\n${destination}\n\n${text}`], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a'); a.href = url; a.download = 'odyssey-checklist.txt'; a.click();
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#C9A96E', border: 'none', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', color: '#2C2C2C', fontFamily: 'DM Sans, sans-serif', fontWeight: '700', transition: 'background 0.2s' }}>
                    <FiDownload size={14} /> Export
                  </motion.button>

                  {/* Save to My Trips */}
                  <motion.button
                    whileHover={{ scale: 1.04, background: 'rgba(201,169,110,0.25)' }}
                    whileTap={{ scale: 0.96 }}
                    onClick={saveToTrips}
                    disabled={saving}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: saving ? 'rgba(255,255,255,0.06)' : 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.35)', borderRadius: '100px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '13px', color: saving ? 'rgba(255,255,255,0.4)' : '#C9A96E', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', transition: 'all 0.2s' }}>
                    {saving ? (
                      <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#C9A96E', borderRadius: '50%' }} /> Saving...</>
                    ) : (
                      <>💾 Save to My Trips</>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>Packing Progress</span>
                  <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>{Math.round(progress)}% complete</span>
                </div>
                <div style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden', marginBottom: '16px' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }}
                    style={{ height: '100%', background: progress === 100 ? '#4A8A4A' : '#C9A96E', borderRadius: '5px' }} />
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setActiveCategory('all')}
                    style={{ padding: '6px 16px', borderRadius: '100px', border: 'none', background: activeCategory === 'all' ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)', color: activeCategory === 'all' ? '#FFFFFF' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '500', transition: 'all 0.2s' }}>
                    All ({allItems.length})
                  </motion.button>
                  {categories.map(cat => {
                    const meta = CATEGORY_META[cat] || { icon: '📌', color: '#8B7355' };
                    const catItems = checklist[cat] || [];
                    const catDone  = catItems.filter(i => i.checked).length;
                    return (
                      <motion.button key={cat} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setActiveCategory(cat)}
                        style={{ padding: '6px 16px', borderRadius: '100px', border: 'none', background: activeCategory === cat ? meta.color : 'rgba(255,255,255,0.06)', color: activeCategory === cat ? '#FFFFFF' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '500', transition: 'all 0.2s' }}>
                        {meta.icon} {cat} ({catDone}/{catItems.length})
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Checklist cards */}
              <div style={{ display: 'grid', gridTemplateColumns: activeCategory === 'all' ? 'repeat(auto-fill, minmax(340px, 1fr))' : '1fr', gap: '16px' }}>
                {displayCategories.map(cat => {
                  const meta  = CATEGORY_META[cat] || { icon: '📌', color: '#8B7355' };
                  const items = checklist[cat] || [];
                  const done  = items.filter(i => i.checked).length;
                  return (
                    <motion.div key={cat} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', overflow: 'hidden' }}>
                      <div style={{ padding: '16px 20px', background: `${meta.color}25`, borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '1.2rem' }}>{meta.icon}</span>
                          <span style={{ fontSize: '14px', fontWeight: '700', color: meta.color, textTransform: 'uppercase', letterSpacing: '1px' }}>{cat}</span>
                        </div>
                        <span style={{ fontSize: '12px', color: meta.color, fontWeight: '600' }}>{done}/{items.length}</span>
                      </div>
                      <div style={{ padding: '12px' }}>
                        <AnimatePresence>
                          {items.map(item => (
                            <motion.div key={item.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: item.checked ? `${meta.color}15` : 'transparent', marginBottom: '4px', cursor: 'pointer', transition: 'background 0.2s' }}
                              onClick={() => toggleItem(cat, item.id)}>
                              <motion.div whileHover={{ scale: 1.1 }}
                                style={{ width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0, border: `2px solid ${item.checked ? meta.color : 'rgba(255,255,255,0.2)'}`, background: item.checked ? meta.color : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                                {item.checked && <FiCheck size={11} color="#fff" />}
                              </motion.div>
                              <span style={{ flex: 1, fontSize: '14px', color: item.checked ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.85)', textDecoration: item.checked ? 'line-through' : 'none', transition: 'all 0.2s' }}>
                                {item.text}
                                {item.custom && <span style={{ fontSize: '10px', color: '#C9A96E', marginLeft: '6px', fontWeight: '600' }}>CUSTOM</span>}
                              </span>
                              <motion.button whileHover={{ scale: 1.2, color: '#D09090' }} onClick={e => { e.stopPropagation(); deleteItem(cat, item.id); }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', padding: 0, display: 'flex', alignItems: 'center', transition: 'color 0.2s' }}>
                                <FiTrash2 size={13} />
                              </motion.button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                          <input type="text" placeholder="Add custom item..." value={newItems[cat] || ''}
                            onChange={e => setNewItems(prev => ({ ...prev, [cat]: e.target.value }))}
                            onKeyDown={e => e.key === 'Enter' && addItem(cat)}
                            style={{ flex: 1, padding: '8px 12px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', fontSize: '13px', outline: 'none', fontFamily: 'DM Sans, sans-serif', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF' }} />
                          <motion.button whileHover={{ scale: 1.1, background: meta.color }} whileTap={{ scale: 0.9 }} onClick={() => addItem(cat)}
                            style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', transition: 'all 0.2s', flexShrink: 0 }}>
                            <FiPlus size={16} />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* 100% complete */}
              <AnimatePresence>
                {progress === 100 && (
                  <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                    style={{ marginTop: '2rem', background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🎉</div>
                    <h3 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.5rem', marginBottom: '8px' }}>You're all packed!</h3>
                    <p style={{ color: 'rgba(255,255,255,0.55)', marginBottom: '1.5rem', fontSize: '14px' }}>Everything is checked off. Have an amazing trip! ✈️</p>
                    <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={() => navigate('/explore')}
                      style={{ background: '#C9A96E', color: '#2C2C2C', border: 'none', padding: '14px 32px', borderRadius: '100px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                      Explore Destinations →
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
