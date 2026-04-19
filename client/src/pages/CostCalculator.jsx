import { useState, useRef } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiUsers, FiCalendar, FiDollarSign, FiPieChart, FiDownload, FiRefreshCw } from 'react-icons/fi';



const CATEGORIES = [
  { id: 'transport', label: 'Transport', icon: '✈️', color: '#6A7AAA', bg: '#EDF0F8' },
  { id: 'accommodation', label: 'Accommodation', icon: '🏨', color: '#C9A96E', bg: '#FDF6EC' },
  { id: 'food', label: 'Food & Drinks', icon: '🍽️', color: '#6A9A6A', bg: '#EDF4ED' },
  { id: 'activities', label: 'Activities', icon: '🎯', color: '#AA6A6A', bg: '#F8EDEC' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️', color: '#9B8BAF', bg: '#F0EDF8' },
  { id: 'misc', label: 'Miscellaneous', icon: '📌', color: '#8B7355', bg: '#F5F0E8' },
];

const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham' },
];

const TRIP_TEMPLATES = [
  {
    name: '🏖️ Goa Weekend',
    travelers: 2, days: 3,
    expenses: [
      { category: 'transport', description: 'Flight (round trip)', amount: 8000, perPerson: true },
      { category: 'accommodation', description: 'Beach resort (2 nights)', amount: 6000, perPerson: false },
      { category: 'food', description: 'Meals & drinks', amount: 3000, perPerson: true },
      { category: 'activities', description: 'Water sports', amount: 2000, perPerson: true },
      { category: 'misc', description: 'Local transport', amount: 1500, perPerson: false },
    ],
  },
  {
    name: '🏔️ Manali Trek',
    travelers: 4, days: 5,
    expenses: [
      { category: 'transport', description: 'Bus tickets (round trip)', amount: 3000, perPerson: true },
      { category: 'accommodation', description: 'Hostel (4 nights)', amount: 1200, perPerson: true },
      { category: 'food', description: 'Meals', amount: 800, perPerson: true },
      { category: 'activities', description: 'Trek permit & guide', amount: 5000, perPerson: false },
      { category: 'misc', description: 'Gear rental', amount: 1000, perPerson: true },
    ],
  },
  {
    name: '🏛️ Rajasthan Tour',
    travelers: 3, days: 7,
    expenses: [
      { category: 'transport', description: 'Train tickets', amount: 2500, perPerson: true },
      { category: 'accommodation', description: 'Heritage hotel (6 nights)', amount: 18000, perPerson: false },
      { category: 'food', description: 'Meals & local food', amount: 1500, perPerson: true },
      { category: 'activities', description: 'Palace & fort entries', amount: 2000, perPerson: true },
      { category: 'transport', description: 'Local cab', amount: 8000, perPerson: false },
    ],
  },
];



export default function CostCalculator() {
  const navigate = useNavigate();
  const [tripName, setTripName] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [days, setDays] = useState(3);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState('');
  const [newExpense, setNewExpense] = useState({ category: 'transport', description: '', amount: '', perPerson: false });
  const [activeView, setActiveView] = useState('list'); // list | breakdown
  const [showTemplates, setShowTemplates] = useState(true);

// ── Read listing data from URL params (from ListingDetail) ──
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const listingTitle = params.get('listingTitle');
  const listingPrice = params.get('listingPrice');
  const priceUnit = params.get('priceUnit');

  if (listingTitle && listingPrice) {
    setTripName(`Trip: ${listingTitle}`);
    const price = parseFloat(listingPrice);
    const isNight = ['night', 'day'].includes(priceUnit);
    setExpenses([{
      id: Date.now(),
      category: 'accommodation',
      description: listingTitle,
      amount: price,
      perPerson: false,
      // Mark as pre-filled from listing
      fromListing: true,
    }]);
    setShowTemplates(false);
    // Show a subtle toast
    setTimeout(() => toast.success(`Added "${listingTitle}" as accommodation 🏨`, { duration: 3000 }), 500);
  }
}, []);

  const addExpense = () => {
    if (!newExpense.description || !newExpense.amount) return;
    setExpenses(prev => [...prev, {
      id: Date.now(),
      ...newExpense,
      amount: parseFloat(newExpense.amount),
    }]);
    setNewExpense({ category: 'transport', description: '', amount: '', perPerson: false });
    setShowTemplates(false);
  };

  const deleteExpense = (id) => setExpenses(prev => prev.filter(e => e.id !== id));

  const loadTemplate = (template) => {
    setTripName(template.name);
    setTravelers(template.travelers);
    setDays(template.days);
    setExpenses(template.expenses.map((e, i) => ({ ...e, id: Date.now() + i })));
    setShowTemplates(false);
  };

  // Calculations
  const totalCost = expenses.reduce((sum, e) =>
    sum + (e.perPerson ? e.amount * travelers : e.amount), 0);
  const perPersonCost = travelers > 0 ? totalCost / travelers : 0;
  const perDayCost = days > 0 ? totalCost / days : 0;
  const budgetNum = parseFloat(budget) || 0;
  const budgetUsed = budgetNum > 0 ? (totalCost / budgetNum) * 100 : 0;
  const remaining = budgetNum - totalCost;

  const byCategory = CATEGORIES.map(cat => {
    const total = expenses
      .filter(e => e.category === cat.id)
      .reduce((sum, e) => sum + (e.perPerson ? e.amount * travelers : e.amount), 0);
    const pct = totalCost > 0 ? (total / totalCost) * 100 : 0;
    return { ...cat, total, pct };
  }).filter(c => c.total > 0);

  const sym = currency.symbol;

  const exportSummary = () => {
    const lines = [
      `ODYSSEY TRIP COST CALCULATOR`,
      `Trip: ${tripName || 'My Trip'}`,
      `Travelers: ${travelers} | Days: ${days} | Currency: ${currency.code}`,
      ``,
      `EXPENSES:`,
      ...expenses.map(e => {
        const cat = CATEGORIES.find(c => c.id === e.category);
        const total = e.perPerson ? e.amount * travelers : e.amount;
        return `${cat?.icon} ${e.description}: ${sym}${total.toLocaleString()}${e.perPerson ? ` (${sym}${e.amount} × ${travelers})` : ''}`;
      }),
      ``,
      `SUMMARY:`,
      `Total Cost: ${sym}${totalCost.toLocaleString()}`,
      `Per Person: ${sym}${Math.round(perPersonCost).toLocaleString()}`,
      `Per Day: ${sym}${Math.round(perDayCost).toLocaleString()}`,
      budgetNum ? `Budget Remaining: ${sym}${remaining.toLocaleString()}` : '',
    ].filter(Boolean).join('\n');

    const blob = new Blob([lines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'odyssey-trip-cost.txt'; a.click();
  };

 return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* ── GLASS HEADER ── */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '4rem 4rem 3rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)' }} />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Smart Tool</p>
            <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3.5rem)', color: '#FFFFFF', marginBottom: '12px', lineHeight: 1.1 }}>
              Trip Cost<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Calculator</em>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', maxWidth: '480px', margin: 0 }}>
              Plan your budget, split costs across travelers, and see exactly where your money goes.
            </p>
          </motion.div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>

        {/* Templates */}
        <AnimatePresence>
          {showTemplates && expenses.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} style={{ marginBottom: '2rem' }}>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', marginBottom: '12px', fontWeight: '500' }}>🚀 Quick start with a template:</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {TRIP_TEMPLATES.map((t, i) => (
                  <motion.button key={i} whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} onClick={() => loadTemplate(t)}
                    style={{ padding: '12px 20px', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '500', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                    {t.name}
                  </motion.button>
                ))}
                <motion.button whileHover={{ scale: 1.04 }} onClick={() => setShowTemplates(false)}
                  style={{ padding: '12px 20px', background: 'transparent', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', color: 'rgba(255,255,255,0.45)', fontFamily: 'DM Sans, sans-serif' }}>
                  Start from scratch
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', alignItems: 'start' }}>

          {/* LEFT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Trip info */}
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
              <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '20px' }}>🗺️ Trip Info</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Trip Name</label>
                  <input type="text" placeholder="e.g. Goa Trip 2025" value={tripName} onChange={e => setTripName(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '15px', outline: 'none', fontFamily: 'DM Sans, sans-serif', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', boxSizing: 'border-box' }} />
                </div>

                {/* Travelers */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                    <FiUsers size={11} style={{ marginRight: '4px' }} />Travelers
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setTravelers(p => Math.max(1, p - 1))}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>−</motion.button>
                    <span style={{ fontSize: '1.4rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif', minWidth: '32px', textAlign: 'center' }}>{travelers}</span>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setTravelers(p => Math.min(20, p + 1))}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>+</motion.button>
                  </div>
                </div>

                {/* Days */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                    <FiCalendar size={11} style={{ marginRight: '4px' }} />Days
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDays(p => Math.max(1, p - 1))}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>−</motion.button>
                    <span style={{ fontSize: '1.4rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif', minWidth: '32px', textAlign: 'center' }}>{days}</span>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDays(p => Math.min(30, p + 1))}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>+</motion.button>
                  </div>
                </div>

                {/* Currency */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Currency</label>
                  <select value={currency.code} onChange={e => setCurrency(CURRENCIES.find(c => c.code === e.target.value))}
                    style={{ width: '100%', padding: '12px 16px', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', outline: 'none', fontFamily: 'DM Sans, sans-serif', background: 'rgba(20,15,8,0.8)', color: '#FFFFFF', cursor: 'pointer' }}>
                    {CURRENCIES.map(c => <option key={c.code} value={c.code} style={{ background: '#1a1a1a' }}>{c.symbol} {c.code} — {c.label}</option>)}
                  </select>
                </div>

                {/* Budget */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Total Budget (optional)</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#C9A96E', fontSize: '15px', fontWeight: '600' }}>{sym}</span>
                    <input type="number" placeholder="0" value={budget} onChange={e => setBudget(e.target.value)}
                      style={{ width: '100%', padding: '12px 16px 12px 32px', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '15px', outline: 'none', fontFamily: 'DM Sans, sans-serif', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', boxSizing: 'border-box' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Add expense */}
            <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
              <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '20px' }}>➕ Add Expense</h3>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {CATEGORIES.map(cat => (
                  <motion.button key={cat.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => setNewExpense(p => ({ ...p, category: cat.id }))}
                    style={{ padding: '6px 14px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '500', background: newExpense.category === cat.id ? cat.color : 'rgba(255,255,255,0.08)', color: newExpense.category === cat.id ? '#FFFFFF' : 'rgba(255,255,255,0.6)', transition: 'all 0.2s' }}>
                    {cat.icon} {cat.label}
                  </motion.button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '10px', alignItems: 'end' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Description</label>
                  <input type="text" placeholder="e.g. Hotel booking" value={newExpense.description}
                    onChange={e => setNewExpense(p => ({ ...p, description: e.target.value }))} onKeyDown={e => e.key === 'Enter' && addExpense()}
                    style={{ width: '100%', padding: '12px 16px', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', outline: 'none', fontFamily: 'DM Sans, sans-serif', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Amount ({sym})</label>
                  <input type="number" placeholder="0" value={newExpense.amount}
                    onChange={e => setNewExpense(p => ({ ...p, amount: e.target.value }))} onKeyDown={e => e.key === 'Enter' && addExpense()}
                    style={{ width: '120px', padding: '12px 16px', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', outline: 'none', fontFamily: 'DM Sans, sans-serif', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF' }} />
                </div>
                <motion.button whileHover={{ scale: 1.05, background: '#D4B480' }} whileTap={{ scale: 0.95 }} onClick={addExpense}
                  style={{ padding: '12px 20px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', transition: 'background 0.2s' }}>
                  <FiPlus size={16} /> Add
                </motion.button>
              </div>
              <div onClick={() => setNewExpense(p => ({ ...p, perPerson: !p.perPerson }))}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px', cursor: 'pointer' }}>
                <motion.div style={{ width: '44px', height: '24px', borderRadius: '100px', background: newExpense.perPerson ? '#C9A96E' : 'rgba(255,255,255,0.15)', position: 'relative', transition: 'background 0.3s', flexShrink: 0 }}>
                  <motion.div animate={{ x: newExpense.perPerson ? 22 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    style={{ position: 'absolute', top: '2px', width: '20px', height: '20px', borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
                </motion.div>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
                  Per person <span style={{ color: 'rgba(255,255,255,0.4)' }}>(× {travelers} travelers = {sym}{((parseFloat(newExpense.amount) || 0) * travelers).toLocaleString()} total)</span>
                </span>
              </div>
            </div>

            {/* Expenses list */}
            {expenses.length > 0 && (
              <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', margin: 0 }}>📋 Expenses ({expenses.length})</h3>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['list', 'breakdown'].map(v => (
                      <motion.button key={v} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setActiveView(v)}
                        style={{ padding: '6px 14px', borderRadius: '100px', border: 'none', background: activeView === v ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)', color: activeView === v ? '#FFFFFF' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '500', textTransform: 'capitalize', transition: 'all 0.2s' }}>
                        {v === 'list' ? '📋 List' : '📊 Breakdown'}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  {activeView === 'list' ? (
                    <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      {expenses.map((exp, i) => {
                        const cat = CATEGORIES.find(c => c.id === exp.category);
                        const total = exp.perPerson ? exp.amount * travelers : exp.amount;
                        return (
                          <motion.div key={exp.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10, height: 0 }} transition={{ delay: i * 0.04 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '12px', marginBottom: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                            <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{cat?.icon}</span>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontWeight: '500', color: '#FFFFFF', fontSize: '14px' }}>{exp.description}</p>
                              <p style={{ margin: 0, color: 'rgba(255,255,255,0.45)', fontSize: '12px' }}>{cat?.label} {exp.perPerson ? `· ${sym}${exp.amount} × ${travelers} people` : '· fixed cost'}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ margin: 0, fontWeight: '700', color: '#FFFFFF', fontSize: '15px', fontFamily: 'Syne, sans-serif' }}>{sym}{total.toLocaleString()}</p>
                              <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>{sym}{Math.round(total / travelers).toLocaleString()} / person</p>
                            </div>
                            <motion.button whileHover={{ scale: 1.2, color: '#D09090' }} onClick={() => deleteExpense(exp.id)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', padding: 0, transition: 'color 0.2s' }}>
                              <FiTrash2 size={14} />
                            </motion.button>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  ) : (
                    <motion.div key="breakdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      {byCategory.map((cat, i) => (
                        <div key={cat.id} style={{ marginBottom: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{ fontSize: '14px', color: '#FFFFFF', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{cat.icon}</span> {cat.label}
                            </span>
                            <span style={{ fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>
                              {sym}{cat.total.toLocaleString()} <span style={{ color: 'rgba(255,255,255,0.35)', fontWeight: '400' }}>({Math.round(cat.pct)}%)</span>
                            </span>
                          </div>
                          <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${cat.pct}%` }} transition={{ duration: 0.6, delay: i * 0.1 }}
                              style={{ height: '100%', background: cat.color, borderRadius: '4px' }} />
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* RIGHT — Summary */}
          <div style={{ position: 'sticky', top: '90px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Total card — already dark, just keep */}
            <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '160px', height: '160px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.12) 0%, transparent 70%)' }} />
              <p style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>{tripName || 'My Trip'}</p>
              <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.8rem', color: '#FFFFFF', marginBottom: '4px', lineHeight: 1 }}>
                {sym}{totalCost.toLocaleString()}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', marginBottom: '24px' }}>total trip cost</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                {[{ label: 'Per Person', value: `${sym}${Math.round(perPersonCost).toLocaleString()}` }, { label: 'Per Day', value: `${sym}${Math.round(perDayCost).toLocaleString()}` }, { label: 'Travelers', value: travelers }, { label: 'Duration', value: `${days} days` }].map((s, i) => (
                  <div key={i}>
                    <p style={{ margin: '0 0 4px', fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</p>
                    <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700', color: '#E8D5B0', fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Budget tracker */}
            {budgetNum > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>Budget Tracker</span>
                  <span style={{ fontSize: '13px', color: budgetUsed > 100 ? '#D09090' : '#8BCF8B', fontWeight: '600' }}>{Math.round(budgetUsed)}% used</span>
                </div>
                <div style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden', marginBottom: '12px' }}>
                  <motion.div animate={{ width: `${Math.min(budgetUsed, 100)}%` }}
                    style={{ height: '100%', background: budgetUsed > 100 ? '#AA6A6A' : budgetUsed > 80 ? '#C9A96E' : '#4A8A4A', borderRadius: '5px', transition: 'background 0.3s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.5)' }}>Budget: {sym}{budgetNum.toLocaleString()}</span>
                  <span style={{ color: remaining < 0 ? '#D09090' : '#8BCF8B', fontWeight: '600' }}>
                    {remaining < 0 ? `Over by ${sym}${Math.abs(remaining).toLocaleString()}` : `${sym}${remaining.toLocaleString()} left`}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Per person split */}
            {expenses.length > 0 && travelers > 1 && (
              <div style={{ background: 'rgba(201,169,110,0.12)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '20px', padding: '24px' }}>
                <p style={{ margin: '0 0 14px', fontWeight: '600', color: '#C9A96E', fontSize: '14px' }}>✨ Cost Split ({travelers} travelers)</p>
                {byCategory.map(cat => (
                  <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '6px' }}>{cat.icon} {cat.label}</span>
                    <span style={{ fontSize: '13px', color: '#C9A96E', fontWeight: '600' }}>{sym}{Math.round(cat.total / travelers).toLocaleString()} each</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid rgba(201,169,110,0.2)', paddingTop: '12px', marginTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFFFFF' }}>Total per person</span>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#C9A96E' }}>{sym}{Math.round(perPersonCost).toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Actions */}
            {expenses.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }} onClick={exportSummary}
                  style={{ width: '100%', padding: '14px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background 0.2s' }}>
                  <FiDownload size={15} /> Export Summary
                </motion.button>
           
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}