import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheck, FiX, FiEye, FiUsers, FiMapPin,
  FiAlertCircle, FiSearch, FiTrash2, FiShield,
  FiExternalLink, FiFileText
} from 'react-icons/fi';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending:  { label: 'Pending',  color: '#C9A96E', bg: 'rgba(201,169,110,0.15)' },
  approved: { label: 'Approved', color: '#8BCF8B', bg: 'rgba(106,154,106,0.15)' },
  rejected: { label: 'Rejected', color: '#D09090', bg: 'rgba(170,106,106,0.15)' },
};

const HOST_VERIFY_STATUS = {
  unsubmitted: { color: 'rgba(255,255,255,0.4)',  bg: 'rgba(255,255,255,0.06)'  },
  pending:     { color: '#C9A96E',               bg: 'rgba(201,169,110,0.15)'  },
  verified:    { color: '#8BCF8B',               bg: 'rgba(106,154,106,0.15)'  },
  rejected:    { color: '#D09090',               bg: 'rgba(170,106,106,0.15)'  },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab,       setActiveTab]       = useState('pending');
  const [listings,        setListings]        = useState([]);
  const [users,           setUsers]           = useState([]);
  const [stats,           setStats]           = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [search,          setSearch]          = useState('');
  const [rejectModal,     setRejectModal]     = useState(null);
  const [rejectReason,    setRejectReason]    = useState('');
  const [previewListing,  setPreviewListing]  = useState(null);
  const [hostRejectModal, setHostRejectModal] = useState(null);
  const [hostRejectNote,  setHostRejectNote]  = useState('');
  const [docViewer,       setDocViewer]       = useState(null); // { url, label }

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, listingsRes, usersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllListings(),
        adminAPI.getAllUsers(),
      ]);
      setStats(statsRes.data?.stats);
      setListings(listingsRes.data?.listings || []);
      setUsers(usersRes.data?.users || []);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try { await adminAPI.approveListing(id); toast.success('Listing approved! ✅'); fetchAll(); }
    catch { toast.error('Failed to approve'); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error('Please provide a reason');
    try {
      await adminAPI.rejectListing(rejectModal._id, rejectReason);
      toast.success('Listing rejected'); setRejectModal(null); setRejectReason(''); fetchAll();
    } catch { toast.error('Failed to reject'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this listing?')) return;
    try { await adminAPI.deleteListing(id); toast.success('Listing deleted'); fetchAll(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleVerifyHost = async (hostId, hostName) => {
    try { await adminAPI.verifyHost(hostId); toast.success(`${hostName} verified! ✅`); fetchAll(); }
    catch { toast.error('Could not verify host'); }
  };

  const handleRejectHost = async () => {
    if (!hostRejectNote.trim()) return toast.error('Please provide a reason');
    try {
      await adminAPI.rejectHost(hostRejectModal._id, hostRejectNote);
      toast.success('Host verification rejected'); setHostRejectModal(null); setHostRejectNote(''); fetchAll();
    } catch { toast.error('Could not reject host'); }
  };

  const pendingListings  = listings.filter(l => l.status === 'pending');
  const approvedListings = listings.filter(l => l.status === 'approved');
  const rejectedListings = listings.filter(l => l.status === 'rejected');
  const hostUsers        = users.filter(u => u.role === 'host');
  const pendingHosts     = hostUsers.filter(h => h.hostProfile?.verificationStatus === 'pending');

  const searchedListings = listings
    .filter(l => activeTab === 'all' ? true : (activeTab === 'users' || activeTab === 'hosts') ? false : l.status === activeTab)
    .filter(l => !search || l.title?.toLowerCase().includes(search.toLowerCase()) || l.city?.toLowerCase().includes(search.toLowerCase()));

  const searchedUsers = users.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const searchedHosts = hostUsers.filter(h =>
    !search || h.name?.toLowerCase().includes(search.toLowerCase()) || h.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (!user || user.role !== 'admin') return null;

  const inputStyle = { width: '100%', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', background: 'rgba(255,255,255,0.08)', transition: 'border 0.2s' };

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* HEADER */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '2.5rem 3rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '8px' }}>🔐 Admin Portal</p>
          <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFFFF', margin: 0 }}>
            Admin <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Dashboard</em>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '6px' }}>
            Logged in as <strong style={{ color: '#C9A96E' }}>{user.name}</strong> · {user.email}
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 3rem' }}>

        {/* STATS */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '12px', marginBottom: '2rem' }}>
            {[
              { label: 'Total Listings', value: stats.totalListings,   icon: '📋', color: '#FFFFFF' },
              { label: 'Pending Review', value: stats.pendingListings,  icon: '🔍', color: '#C9A96E' },
              { label: 'Approved',       value: stats.approvedListings, icon: '✅', color: '#8BCF8B' },
              { label: 'Rejected',       value: stats.rejectedListings, icon: '❌', color: '#D09090' },
              { label: 'Total Users',    value: stats.totalUsers,       icon: '👥', color: '#9BAAD0' },
              { label: 'Hosts Pending',  value: pendingHosts.length,    icon: '🏡', color: '#C9A96E' },
            ].map((s, i) => (
              <motion.div key={i} whileHover={{ y: -3 }} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>{s.icon}</div>
                <div style={{ fontSize: '1.6rem', fontWeight: '700', color: s.color, fontFamily: 'Syne, sans-serif' }}>{s.value}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '3px' }}>{s.label}</div>
              </motion.div>
            ))}
          </div>
        )}

        {/* ALERTS */}
        {pendingListings.length > 0 && activeTab !== 'pending' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onClick={() => setActiveTab('pending')}
            style={{ background: 'rgba(201,169,110,0.12)', border: '1px solid rgba(201,169,110,0.35)', borderRadius: '14px', padding: '14px 20px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <FiAlertCircle style={{ color: '#C9A96E', flexShrink: 0 }} size={18} />
            <p style={{ margin: 0, color: '#C9A96E', fontWeight: '600', fontSize: '14px' }}>{pendingListings.length} listing{pendingListings.length > 1 ? 's' : ''} waiting for review →</p>
          </motion.div>
        )}
        {pendingHosts.length > 0 && activeTab !== 'hosts' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onClick={() => setActiveTab('hosts')}
            style={{ background: 'rgba(106,154,106,0.1)', border: '1px solid rgba(106,154,106,0.3)', borderRadius: '14px', padding: '14px 20px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <FiShield style={{ color: '#8BCF8B', flexShrink: 0 }} size={18} />
            <p style={{ margin: 0, color: '#8BCF8B', fontWeight: '600', fontSize: '14px' }}>{pendingHosts.length} host{pendingHosts.length > 1 ? 's' : ''} pending identity verification →</p>
          </motion.div>
        )}

        {/* SEARCH */}
        <div style={{ position: 'relative', marginBottom: '1.5rem', maxWidth: '420px' }}>
          <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
          <input type="text" placeholder={activeTab === 'hosts' ? 'Search hosts...' : 'Search listings or users...'}
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputStyle, padding: '12px 12px 12px 42px', borderRadius: '100px' }}
            onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
        </div>

        {/* TABS */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.07)', padding: '4px', borderRadius: '100px', width: 'fit-content', border: '1px solid rgba(255,255,255,0.12)', flexWrap: 'wrap' }}>
          {[
            { id: 'pending',  label: `🔍 Pending (${pendingListings.length})` },
            { id: 'approved', label: `✅ Approved (${approvedListings.length})` },
            { id: 'rejected', label: `❌ Rejected (${rejectedListings.length})` },
            { id: 'all',      label: `📋 All Listings` },
            { id: 'users',    label: `👥 Users (${users.length})` },
            { id: 'hosts',    label: `🏡 Hosts (${hostUsers.length})${pendingHosts.length > 0 ? ` · ${pendingHosts.length} pending` : ''}` },
          ].map(tab => (
            <motion.button key={tab.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setActiveTab(tab.id); setSearch(''); }}
              style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', background: activeTab === tab.id ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeTab === tab.id ? '#FFFFFF' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '12px', fontWeight: activeTab === tab.id ? '600' : '400', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* CONTENT */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
            {[1,2,3].map(i => <div key={i} style={{ height: '320px', background: 'rgba(255,255,255,0.06)', borderRadius: '20px' }} />)}
          </div>

        ) : activeTab === 'users' ? (
          /* USERS TABLE */
          <div style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', overflow: 'hidden' }}>
            <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', gap: '12px' }}>
              {['Name', 'Email', 'Role', 'Joined'].map(h => (
                <span key={h} style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</span>
              ))}
            </div>
            {searchedUsers.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '14px' }}>No users found</div>
            ) : searchedUsers.map((u, i) => (
              <motion.div key={u._id} whileHover={{ background: 'rgba(255,255,255,0.04)' }}
                style={{ padding: '16px 24px', borderBottom: i < searchedUsers.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', gap: '12px', alignItems: 'center', transition: 'background 0.15s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '13px', fontWeight: '700', flexShrink: 0 }}>
                    {u.name?.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '14px', color: '#FFFFFF', fontWeight: '500' }}>{u.name}</span>
                </div>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)' }}>{u.email}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: u.role === 'admin' ? '#C9A96E' : u.role === 'host' ? '#8BCF8B' : 'rgba(255,255,255,0.5)', background: u.role === 'admin' ? 'rgba(201,169,110,0.15)' : u.role === 'host' ? 'rgba(106,154,106,0.15)' : 'rgba(255,255,255,0.07)', padding: '3px 10px', borderRadius: '100px', display: 'inline-block' }}>
                  {u.role}
                </span>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—'}
                </span>
              </motion.div>
            ))}
          </div>

        ) : activeTab === 'hosts' ? (
          /* HOSTS VERIFICATION TAB */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {searchedHosts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🏡</div>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '15px' }}>No hosts registered yet</p>
              </div>
            ) : searchedHosts.map((host, i) => {
              const vStatus    = host.hostProfile?.verificationStatus || 'unsubmitted';
              const isVerified = host.hostProfile?.isVerified;
              const vs         = HOST_VERIFY_STATUS[vStatus] || HOST_VERIFY_STATUS.unsubmitted;

              return (
                <motion.div key={host._id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: `1px solid ${vStatus === 'pending' ? 'rgba(201,169,110,0.35)' : isVerified ? 'rgba(106,154,106,0.25)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '22px', overflow: 'hidden' }}>

                  {/* Host header */}
                  <div style={{ padding: '22px 26px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.3rem', fontWeight: '700', flexShrink: 0, fontFamily: 'Syne, serif' }}>
                      {host.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <h3 style={{ margin: 0, fontSize: '17px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500' }}>{host.name}</h3>
                        <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 12px', borderRadius: '100px', background: vs.bg, color: vs.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {isVerified ? '✅ Verified' : vStatus === 'pending' ? '🔍 Pending' : vStatus === 'rejected' ? '❌ Rejected' : '⬜ Not Submitted'}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>{host.email}</p>
                      {host.phone && <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>📞 {host.phone}</p>}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px' }}>Joined</p>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#FFFFFF' }}>
                        {host.createdAt ? new Date(host.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </p>
                    </div>
                  </div>

                  <div style={{ padding: '22px 26px' }}>
                    {/* KYC details */}
                    <p style={{ margin: '0 0 12px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '700' }}>KYC Details</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '20px' }}>
                      {[
                        { label: 'Aadhaar (last 4)', value: host.hostProfile?.aadhaarNumber || '—' },
                        { label: 'PAN Number',        value: host.hostProfile?.panNumber     || '—' },
                        { label: 'Business Name',     value: host.hostProfile?.businessName  || '—' },
                        { label: 'GST Number',        value: host.hostProfile?.gstNumber     || '—' },
                        { label: 'Bank Account',      value: host.hostProfile?.bankAccount ? `****${host.hostProfile.bankAccount}` : '—' },
                        { label: 'IFSC Code',         value: host.hostProfile?.ifscCode      || '—' },
                      ].map((item, j) => (
                        <div key={j} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '12px 14px' }}>
                          <p style={{ margin: '0 0 4px', fontSize: '10px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px' }}>{item.label}</p>
                          <p style={{ margin: 0, fontSize: '14px', color: item.value === '—' ? 'rgba(255,255,255,0.2)' : '#FFFFFF', fontWeight: '500' }}>{item.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Host bio */}
                    {host.hostProfile?.hostBio && (
                      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '14px 16px', marginBottom: '20px' }}>
                        <p style={{ margin: '0 0 6px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Host Bio</p>
                        <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>{host.hostProfile.hostBio}</p>
                      </div>
                    )}

                    {/* Document thumbnails */}
                    {(host.hostProfile?.aadhaarDoc || host.hostProfile?.panDoc) && (
                      <div style={{ marginBottom: '20px' }}>
                        <p style={{ margin: '0 0 12px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '700' }}>Uploaded Documents</p>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                          {[
                            { url: host.hostProfile?.aadhaarDoc, label: `${host.name} — Aadhaar Card`, name: 'Aadhaar Card' },
                            { url: host.hostProfile?.panDoc,     label: `${host.name} — PAN Card`,     name: 'PAN Card'     },
                          ].filter(d => d.url).map((doc, j) => (
                            <div key={j} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {/* Thumbnail */}
                              <div style={{ position: 'relative', width: '150px', height: '95px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}
                                onClick={() => setDocViewer({ url: doc.url, label: doc.label })}>
                                <img src={doc.url} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  onError={e => {
                                    e.target.style.display = 'none';
                                    const fallback = e.target.nextSibling;
                                    if (fallback) fallback.style.display = 'flex';
                                  }} />
                                {/* PDF fallback */}
                                <div style={{ display: 'none', position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '6px' }}>
                                  <FiFileText size={28} color="rgba(255,255,255,0.3)" />
                                  <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', textAlign: 'center' }}>PDF / Document</span>
                                </div>
                                {/* Hover overlay */}
                                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.5)'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}>
                                  <FiEye color="rgba(255,255,255,0)" size={22} style={{ transition: 'color 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#FFFFFF'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0)'} />
                                </div>
                              </div>
                              {/* Buttons */}
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                  onClick={() => setDocViewer({ url: doc.url, label: doc.label })}
                                  style={{ flex: 1, padding: '6px 10px', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '8px', color: '#C9A96E', cursor: 'pointer', fontSize: '11px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', transition: 'all 0.2s' }}>
                                  <FiEye size={11} /> View
                                </motion.button>
                                <a href={doc.url} target="_blank" rel="noreferrer"
                                  style={{ padding: '6px 8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                                  <FiExternalLink size={11} />
                                </a>
                              </div>
                              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>{doc.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No docs */}
                    {!host.hostProfile?.aadhaarDoc && !host.hostProfile?.panDoc && (
                      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '12px', padding: '16px', marginBottom: '20px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>No documents uploaded yet</p>
                      </div>
                    )}

                    {/* Rejection note */}
                    {vStatus === 'rejected' && host.hostProfile?.rejectionNote && (
                      <div style={{ background: 'rgba(170,106,106,0.1)', border: '1px solid rgba(170,106,106,0.25)', borderRadius: '12px', padding: '14px 16px', marginBottom: '20px', display: 'flex', gap: '10px' }}>
                        <FiAlertCircle style={{ color: '#D09090', flexShrink: 0, marginTop: '2px' }} size={15} />
                        <div>
                          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#D09090', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rejection Reason</p>
                          <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>{host.hostProfile.rejectionNote}</p>
                        </div>
                      </div>
                    )}

                    {/* Verified date */}
                    {isVerified && host.hostProfile?.verifiedAt && (
                      <div style={{ background: 'rgba(106,154,106,0.1)', border: '1px solid rgba(106,154,106,0.2)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#8BCF8B' }}>
                          ✅ Verified on {new Date(host.hostProfile.verifiedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {!isVerified && (
                        <motion.button whileHover={{ scale: 1.04, background: 'rgba(106,154,106,0.3)' }} whileTap={{ scale: 0.96 }}
                          onClick={() => handleVerifyHost(host._id, host.name)}
                          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', background: 'rgba(106,154,106,0.15)', color: '#8BCF8B', border: '1px solid rgba(106,154,106,0.3)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                          <FiCheck size={14} /> Verify Host
                        </motion.button>
                      )}
                      {isVerified && (
                        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                          onClick={() => { setHostRejectModal(host); setHostRejectNote(''); }}
                          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', background: 'rgba(170,106,106,0.15)', color: '#D09090', border: '1px solid rgba(170,106,106,0.3)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                          <FiX size={14} /> Revoke Verification
                        </motion.button>
                      )}
                      {!isVerified && vStatus === 'pending' && (
                        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                          onClick={() => { setHostRejectModal(host); setHostRejectNote(''); }}
                          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', background: 'rgba(170,106,106,0.15)', color: '#D09090', border: '1px solid rgba(170,106,106,0.3)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                          <FiX size={14} /> Reject
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

        ) : (
          /* LISTINGS GRID */
          searchedListings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px' }}>No {activeTab} listings found</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {searchedListings.map((listing, i) => {
                const status = STATUS_CONFIG[listing.status] || STATUS_CONFIG.pending;
                const img = listing.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=400';
                return (
                  <motion.div key={listing._id}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: `1px solid ${listing.status === 'pending' ? 'rgba(201,169,110,0.3)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '20px', overflow: 'hidden' }}>
                    <div style={{ display: 'flex' }}>
                      <div style={{ width: '200px', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
                        <img src={img} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '160px' }}
                          onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=400'; }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent 60%, rgba(0,0,0,0.3))' }} />
                      </div>
                      <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px', gap: '12px' }}>
                            <div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#C9A96E', background: 'rgba(201,169,110,0.15)', padding: '2px 10px', borderRadius: '100px' }}>{listing.type}</span>
                                <span style={{ fontSize: '11px', fontWeight: '700', color: status.color, background: status.bg, padding: '2px 10px', borderRadius: '100px' }}>{status.label}</span>
                                {listing.host && <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', gap: '4px' }}><FiUsers size={11} /> {listing.host.name} · {listing.host.email}</span>}
                              </div>
                              <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500', lineHeight: 1.3 }}>{listing.title}</h3>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                                <FiMapPin style={{ color: '#C9A96E', fontSize: '11px' }} />
                                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>{listing.city}, {listing.country}</span>
                              </div>
                              {listing.description && (
                                <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                  {listing.description}
                                </p>
                              )}
                            </div>
                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>₹{listing.price?.toLocaleString()}</div>
                              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>/ {listing.priceUnit}</div>
                            </div>
                          </div>
                          {listing.status === 'rejected' && listing.rejectionReason && (
                            <div style={{ background: 'rgba(170,106,106,0.1)', border: '1px solid rgba(170,106,106,0.25)', borderRadius: '10px', padding: '10px 14px', marginTop: '8px', display: 'flex', gap: '8px' }}>
                              <FiAlertCircle style={{ color: '#D09090', flexShrink: 0, marginTop: '2px' }} size={13} />
                              <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>
                                <strong style={{ color: '#D09090' }}>Reason: </strong>{listing.rejectionReason}
                              </p>
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
                          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setPreviewListing(listing)}
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                            <FiEye size={13} /> Preview
                          </motion.button>
                          {listing.status !== 'approved' && (
                            <motion.button whileHover={{ scale: 1.04, background: 'rgba(106,154,106,0.3)' }} whileTap={{ scale: 0.96 }} onClick={() => handleApprove(listing._id)}
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', background: 'rgba(106,154,106,0.15)', color: '#8BCF8B', border: '1px solid rgba(106,154,106,0.3)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                              <FiCheck size={13} /> Approve
                            </motion.button>
                          )}
                          {listing.status !== 'rejected' && (
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => { setRejectModal(listing); setRejectReason(''); }}
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', background: 'rgba(170,106,106,0.15)', color: '#D09090', border: '1px solid rgba(170,106,106,0.3)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                              <FiX size={13} /> Reject
                            </motion.button>
                          )}
                          {listing.status === 'approved' && (
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => { setRejectModal(listing); setRejectReason(''); }}
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', background: 'rgba(170,106,106,0.15)', color: '#D09090', border: '1px solid rgba(170,106,106,0.3)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                              <FiX size={13} /> Revoke
                            </motion.button>
                          )}
                          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => handleDelete(listing._id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', background: 'transparent', color: 'rgba(255,255,255,0.35)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                            <FiTrash2 size={13} /> Delete
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* DOCUMENT VIEWER MODAL */}
      <AnimatePresence>
        {docViewer && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDocViewer(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)', zIndex: 400 }} />
            <motion.div initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.93 }}
              style={{ position: 'fixed', top: '10%', left: '22%', transform: 'translate(-50%,-50%)', background: 'rgba(12,10,6,0.98)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '24px', maxWidth: '720px', width: 'calc(100% - 3rem)', maxHeight: '90vh', zIndex: 401, display: 'flex', flexDirection: 'column', gap: '16px' }}
              onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.1rem' }}>{docViewer.label}</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <a href={docViewer.url} target="_blank" rel="noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '100px', color: '#C9A96E', textDecoration: 'none', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600' }}>
                    <FiExternalLink size={12} /> Open in new tab
                  </a>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDocViewer(null)}
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                    <FiX size={16} />
                  </motion.button>
                </div>
              </div>
              <div style={{ flex: 1, overflow: 'hidden', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', minHeight: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={docViewer.url} alt={docViewer.label}
                  style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: '10px' }}
                  onError={e => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `<div style="text-align:center;padding:3rem;color:rgba(255,255,255,0.4);font-family:DM Sans,sans-serif"><div style="font-size:3rem;margin-bottom:12px">📄</div><p style="font-size:14px;margin:0 0 12px">This appears to be a PDF or non-image file</p><a href="${docViewer.url}" target="_blank" style="color:#C9A96E;font-size:13px;text-decoration:none">Open in new tab to view →</a></div>`;
                  }} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* HOST REJECT MODAL */}
      <AnimatePresence>
        {hostRejectModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHostRejectModal(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 300 }} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
              style={{ position: 'fixed', top: '19%', left: '32%', transform: 'translate(-50%,-50%)', background: 'rgba(15,12,8,0.97)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '32px', maxWidth: '480px', width: '100%', zIndex: 301 }}>
              <h3 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.5rem', marginBottom: '6px' }}>
                {hostRejectModal.hostProfile?.isVerified ? 'Revoke Verification' : 'Reject Host Verification'}
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '20px' }}>
               — this note will be shown to the host.
              </p>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Reason *</label>
              <textarea rows={4} value={hostRejectNote} onChange={e => setHostRejectNote(e.target.value)}
                placeholder="e.g. Aadhaar image is blurry, please re-upload a clear photo..."
                style={{ width: '100%', padding: '14px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', background: 'rgba(255,255,255,0.08)', resize: 'vertical', marginBottom: '20px' }}
                onFocus={e => e.target.style.borderColor = '#D09090'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
              <div style={{ display: 'flex', gap: '12px' }}>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setHostRejectModal(null)}
                  style={{ flex: 1, padding: '13px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif' }}>
                  Cancel
                </motion.button>
                <motion.button whileHover={{ scale: 1.03, background: '#c05050' }} whileTap={{ scale: 0.97 }} onClick={handleRejectHost}
                  style={{ flex: 1, padding: '13px', background: '#AA6A6A', color: '#FFFFFF', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                  {hostRejectModal.hostProfile?.isVerified ? 'Revoke & Notify' : 'Reject & Notify'}
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* LISTING REJECT MODAL */}
      <AnimatePresence>
        {rejectModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setRejectModal(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 300 }} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
              style={{ position: 'fixed', top: '20%', left: '32%', transform: 'translate(-50%,-50%)', background: 'rgba(15,12,8,0.97)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '32px', maxWidth: '480px', width: '100%', zIndex: 301 }}>
              <h3 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.5rem', marginBottom: '6px' }}>Reject Listing</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '20px' }}>
                "{rejectModal.title}" — state a reason so the host can improve and resubmit.
              </p>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Rejection Reason *</label>
              <textarea rows={4} value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                placeholder="e.g. Images are low quality, description is too short..."
                style={{ width: '100%', padding: '14px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', background: 'rgba(255,255,255,0.08)', resize: 'vertical', marginBottom: '20px' }}
                onFocus={e => e.target.style.borderColor = '#D09090'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
              <div style={{ display: 'flex', gap: '12px' }}>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setRejectModal(null)}
                  style={{ flex: 1, padding: '13px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif' }}>
                  Cancel
                </motion.button>
                <motion.button whileHover={{ scale: 1.03, background: '#c05050' }} whileTap={{ scale: 0.97 }} onClick={handleReject}
                  style={{ flex: 1, padding: '13px', background: '#AA6A6A', color: '#FFFFFF', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>
                  Send Rejection
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* LISTING PREVIEW MODAL */}
      <AnimatePresence>
        {previewListing && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreviewListing(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)', zIndex: 300 }} />
            <motion.div initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.93 }}
              style={{ position: 'fixed', top: '4%', left: '22%', transform: 'translate(-50%,-50%)', background: 'rgba(12,10,6,0.97)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '28px', maxWidth: '680px', width: 'calc(100% - 3rem)', maxHeight: '90vh', overflowY: 'auto', zIndex: 301 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.3rem', margin: 0 }}>Listing Preview</h3>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setPreviewListing(null)}
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                  <FiX size={16} />
                </motion.button>
              </div>
              {previewListing.images?.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', overflowX: 'auto', paddingBottom: '4px' }}>
                  {previewListing.images.map((img, i) => (
                    <img key={i} src={img} alt="" style={{ width: i === 0 ? '320px' : '160px', height: '200px', objectFit: 'cover', borderRadius: '12px', flexShrink: 0 }}
                      onError={e => { e.target.style.display = 'none'; }} />
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <span style={{ background: 'rgba(201,169,110,0.15)', color: '#C9A96E', padding: '4px 14px', borderRadius: '100px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}>{previewListing.type}</span>
                {previewListing.category && <span style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', padding: '4px 14px', borderRadius: '100px', fontSize: '11px' }}>{previewListing.category}</span>}
              </div>
              <h2 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.6rem', marginBottom: '8px' }}>{previewListing.title}</h2>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '13px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiMapPin size={12} color="#C9A96E" /> {previewListing.city}, {previewListing.country}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', lineHeight: 1.8, marginBottom: '16px' }}>{previewListing.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
                {[
                  { label: 'Price', value: `₹${previewListing.price?.toLocaleString()} / ${previewListing.priceUnit}` },
                  { label: 'Max Guests', value: previewListing.maxGuests },
                  { label: 'Bedrooms', value: previewListing.bedrooms || '—' },
                ].map((s, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>{s.label}</p>
                    <p style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
                  </div>
                ))}
              </div>
              {previewListing.amenities?.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Amenities</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {previewListing.amenities.map(a => (
                      <span key={a} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', padding: '4px 12px', borderRadius: '100px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FiCheck size={10} style={{ color: '#8BCF8B' }} /> {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {previewListing.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
                  {previewListing.tags.map(t => (
                    <span key={t} style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.2)', padding: '3px 12px', borderRadius: '100px', fontSize: '11px', color: '#C9A96E' }}>#{t}</span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px' }}>
                {previewListing.status !== 'approved' && (
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    onClick={() => { handleApprove(previewListing._id); setPreviewListing(null); }}
                    style={{ flex: 1, padding: '13px', background: 'rgba(106,154,106,0.15)', color: '#8BCF8B', border: '1px solid rgba(106,154,106,0.3)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <FiCheck size={15} /> Approve Listing
                  </motion.button>
                )}
                {previewListing.status !== 'rejected' && (
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    onClick={() => { setPreviewListing(null); setRejectModal(previewListing); setRejectReason(''); }}
                    style={{ flex: 1, padding: '13px', background: 'rgba(170,106,106,0.15)', color: '#D09090', border: '1px solid rgba(170,106,106,0.3)', borderRadius: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <FiX size={15} /> Reject Listing
                  </motion.button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}