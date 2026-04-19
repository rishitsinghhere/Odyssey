import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiEdit2, FiTrash2, FiCheck, FiX, FiMapPin,
  FiEye, FiClock, FiAlertCircle, FiUpload, FiFileText,
  FiUser, FiShield, FiCalendar, FiUsers, FiMail, FiPhone
} from 'react-icons/fi';
import { hostAPI, hostVerifyAPI, uploadImages, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending:  { label: 'Under Review', color: '#C9A96E', bg: 'rgba(201,169,110,0.15)', border: 'rgba(201,169,110,0.3)',  icon: <FiClock size={12}/> },
  approved: { label: 'Live',         color: '#8BCF8B', bg: 'rgba(106,154,106,0.15)', border: 'rgba(106,154,106,0.3)',  icon: <FiCheck size={12}/> },
  rejected: { label: 'Rejected',     color: '#D09090', bg: 'rgba(170,106,106,0.15)', border: 'rgba(170,106,106,0.3)', icon: <FiX size={12}/> },
};

const BOOKING_STATUS_COLORS = {
  confirmed:  { color: '#8BCF8B', bg: 'rgba(106,154,106,0.2)'  },
  pending:    { color: '#C9A96E', bg: 'rgba(201,169,110,0.2)'  },
  cancelled:  { color: '#D09090', bg: 'rgba(170,106,106,0.2)'  },
  completed:  { color: '#9BAAD0', bg: 'rgba(106,122,170,0.2)'  },
};

const LISTING_TYPES   = ['Stay', 'Experience', 'Service', 'Package'];
const PRICE_UNITS     = ['night', 'day', 'person', 'session', 'package'];
const AMENITY_OPTIONS = [
  'WiFi', 'Air Conditioning', 'Heating', 'Kitchen', 'Washing Machine', 'Free Parking',
  'Pool', 'Hot Tub', 'Gym', 'TV', 'Workspace', 'Breakfast Included',
  'Pet Friendly', 'Balcony', 'Garden', 'Beach Access', 'Mountain View', 'City View',
];

const EMPTY_FORM = {
  title: '', type: 'Stay', description: '', city: '', country: '', address: '',
  price: '', priceUnit: 'night', maxGuests: 2, bedrooms: 0, bathrooms: 0,
  amenities: [], tags: '', images: [], category: '', duration: '',
};

export default function HostDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [listings,      setListings]      = useState([]);
  const [hostBookings,  setHostBookings]  = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [showForm,      setShowForm]      = useState(false);
  const [editingId,     setEditingId]     = useState(null);
  const [submitting,    setSubmitting]    = useState(false);
  const [activeTab,     setActiveTab]     = useState('all');
  const [form,          setForm]          = useState(EMPTY_FORM);
  const [deleteId,      setDeleteId]      = useState(null);
  const [activeView,    setActiveView]    = useState('listings'); // 'listings' | 'bookings' | 'profile'

  // Image upload state
  const [uploadedImages,    setUploadedImages]    = useState([]);
  const [uploadedImageUrls, setUploadedImageUrls] = useState([]);
  const [uploadingImages,   setUploadingImages]   = useState(false);
  const [imageUrlInput,     setImageUrlInput]     = useState('');

  // Host profile state
  const [hostProfile,   setHostProfile]   = useState({ phone: '', bio: '', hostBio: '', businessName: '', aadhaarNumber: '', panNumber: '', bankAccount: '', ifscCode: '', languages: [], responseTime: 'Within a day' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [aadhaarFile,   setAadhaarFile]   = useState(null);
  const [panFile,       setPanFile]       = useState(null);
  const [uploadingDocs, setUploadingDocs] = useState(false);

const [aadhaarDoc, setAadhaarDoc] = useState(''); 
const [panDoc, setPanDoc] = useState('');

  useEffect(() => {
    if (!user || (user.role !== 'host' && user.role !== 'admin')) { navigate('/'); return; }
    fetchListings();
    fetchHostProfile();
    fetchHostBookings();
  }, [user]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const res = await hostAPI.getMyListings();
      setListings(res.data?.listings || []);
    } catch { toast.error('Could not load listings'); }
    finally { setLoading(false); }
  };

  const fetchHostBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await bookingAPI.getHost();
      setHostBookings(res.data?.bookings || []);
    } catch {}
    finally { setLoadingBookings(false); }
  };

  const fetchHostProfile = async () => {
    try {
      const res = await hostVerifyAPI.getProfile();
      const u = res.data?.user;
      // Also store doc URLs separately
setAadhaarDoc(u.hostProfile?.aadhaarDoc || '');
setPanDoc(u.hostProfile?.panDoc || '');
      if (u) {
        setHostProfile({
          phone:          u.phone || '',
          bio:            u.bio || '',
          hostBio:        u.hostProfile?.hostBio || '',
          businessName:   u.hostProfile?.businessName || '',
          aadhaarNumber:  u.hostProfile?.aadhaarNumber || '',
          panNumber:      u.hostProfile?.panNumber || '',
          bankAccount:    u.hostProfile?.bankAccount || '',
          ifscCode:       u.hostProfile?.ifscCode || '',
          languages:      u.hostProfile?.languages || [],
          responseTime:   u.hostProfile?.responseTime || 'Within a day',
          verificationStatus: u.hostProfile?.verificationStatus || 'unsubmitted',
          isVerified:     u.hostProfile?.isVerified || false,
          
        });
      }
    } catch {}
  };

  const handleFormChange = (key, value) => setForm(p => ({ ...p, [key]: value }));
  const toggleAmenity = (a) => setForm(p => ({ ...p, amenities: p.amenities.includes(a) ? p.amenities.filter(x => x !== a) : [...p.amenities, a] }));

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (uploadedImageUrls.length + files.length > 10) { toast.error('Maximum 10 images'); return; }
    const localPreviews = files.map(f => URL.createObjectURL(f));
    setUploadedImages(prev => [...prev, ...localPreviews]);
    setUploadingImages(true);
    try {
      const urls = await uploadImages(files);
      setUploadedImageUrls(prev => [...prev, ...urls]);
      toast.success(`${urls.length} image${urls.length > 1 ? 's' : ''} uploaded!`);
    } catch { toast.error('Image upload failed'); setUploadedImages(prev => prev.slice(0, prev.length - files.length)); }
    finally { setUploadingImages(false); e.target.value = ''; }
  };

  const removeImage = (index) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
    setUploadedImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (uploadedImageUrls.length >= 10) { toast.error('Maximum 10 images'); return; }
    setUploadedImageUrls(prev => [...prev, url]);
    setUploadedImages(prev => [...prev, url]);
    setImageUrlInput('');
  };

  const openCreate = () => {
    setForm(EMPTY_FORM); setEditingId(null);
    setUploadedImages([]); setUploadedImageUrls([]); setImageUrlInput('');
    setShowForm(true);
  };

  const openEdit = (listing) => {
    setForm({ title: listing.title || '', type: listing.type || 'Stay', description: listing.description || '', city: listing.city || '', country: listing.country || '', address: listing.address || '', price: listing.price || '', priceUnit: listing.priceUnit || 'night', maxGuests: listing.maxGuests || 2, bedrooms: listing.bedrooms || 0, bathrooms: listing.bathrooms || 0, amenities: listing.amenities || [], tags: listing.tags?.join(', ') || '', images: listing.images || [], category: listing.category || '', duration: listing.duration || '' });
    setUploadedImageUrls(listing.images || []);
    setUploadedImages(listing.images || []);
    setEditingId(listing._id); setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.city || !form.country || !form.price || !form.description) return toast.error('Please fill all required fields');
    if (uploadingImages) return toast.error('Please wait for images to finish uploading');
    setSubmitting(true);
    try {
      const payload = { ...form, price: Number(form.price), maxGuests: Number(form.maxGuests), bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms), tags: typeof form.tags === 'string' ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : form.tags, images: uploadedImageUrls };
      if (editingId) { await hostAPI.updateListing(editingId, payload); toast.success('Listing updated — submitted for review '); }
      else           { await hostAPI.createListing(payload);            toast.success('Listing submitted for admin review! '); }
      setShowForm(false); fetchListings();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit listing'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await hostAPI.deleteListing(id); toast.success('Listing deleted'); setDeleteId(null); fetchListings(); }
    catch { toast.error('Could not delete listing'); }
  };

  const handleSaveProfile = async () => {
    if (!hostProfile.phone?.trim()) return toast.error('Phone number is required');
    if (hostProfile.phone.length < 10) return toast.error('Enter a valid phone number');
    if (!hostProfile.aadhaarNumber?.trim()) return toast.error('Aadhaar last 4 digits are required');
    if (hostProfile.aadhaarNumber.length !== 4) return toast.error('Enter exactly 4 digits of Aadhaar');
    if (!hostProfile.hostBio?.trim()) return toast.error('Please write a short host bio');
    setSavingProfile(true);
    try {
      await hostVerifyAPI.updateProfile(hostProfile);
      toast.success('Profile saved! Submitted for verification 🔍');
      fetchHostProfile();
    } catch { toast.error('Could not save profile'); }
    finally { setSavingProfile(false); }
  };

  const handleUploadDoc = async (file, docType) => {
    if (!file) return;
    setUploadingDocs(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('docType', docType);
      await hostVerifyAPI.uploadDoc(formData);
      toast.success(`${docType === 'pan' ? 'PAN' : 'Aadhaar'} uploaded!`);
      fetchHostProfile();
    } catch { toast.error('Document upload failed'); }
    finally { setUploadingDocs(false); }
  };

  const filtered = listings.filter(l => activeTab === 'all' ? true : l.status === activeTab);
  const counts = { all: listings.length, approved: listings.filter(l => l.status === 'approved').length, pending: listings.filter(l => l.status === 'pending').length, rejected: listings.filter(l => l.status === 'rejected').length };
  const pendingBookings = hostBookings.filter(b => b.status === 'confirmed' || b.status === 'pending');

  const inputStyle = { width: '100%', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '14px', color: '#FFFFFF', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', background: 'rgba(255,255,255,0.08)', transition: 'border 0.2s' };

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '60px' }}>

      {/* Header */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '2.5rem 3rem' }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '8px' }}>Host Portal</p>
            <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFFFF', margin: 0 }}>
              {activeView === 'listings' ? <>My <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Listings</em></>
               : activeView === 'bookings' ? <>My <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Bookings</em></>
               : <>Host <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Profile</em></>}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* View toggle */}
            <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.07)', padding: '4px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.12)' }}>
              {[
                { id: 'listings', label: '📋 Listings' },
                { id: 'bookings', label: `📅 Bookings${pendingBookings.length > 0 ? ` (${pendingBookings.length})` : ''}` },
                { id: 'profile',  label: '👤 Profile' },
              ].map(v => (
                <motion.button key={v.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setActiveView(v.id)}
                  style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', background: activeView === v.id ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeView === v.id ? '#FFFFFF' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '13px', fontWeight: activeView === v.id ? '600' : '400', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                  {v.label}
                </motion.button>
              ))}
            </div>
            {activeView === 'listings' && (
              <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={openCreate}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#C9A96E', color: '#2C2C2C', border: 'none', padding: '12px 24px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                <FiPlus size={16} /> New Listing
              </motion.button>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem 3rem' }}>

        {/* ── LISTINGS VIEW ── */}
        {activeView === 'listings' && (
          <>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '2rem' }}>
              {[
                { label: 'Total Listings', value: counts.all,      icon: '📋', color: '#FFFFFF' },
                { label: 'Live',           value: counts.approved,  icon: '✅', color: '#8BCF8B' },
                { label: 'Under Review',   value: counts.pending,   icon: '🔍', color: '#C9A96E' },
                { label: 'Rejected',       value: counts.rejected,  icon: '❌', color: '#D09090' },
              ].map((s, i) => (
                <motion.div key={i} whileHover={{ y: -3 }} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{s.icon}</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '700', color: s.color, fontFamily: 'Syne, sans-serif' }}>{s.value}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', marginTop: '4px' }}>{s.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.07)', padding: '4px', borderRadius: '100px', width: 'fit-content', border: '1px solid rgba(255,255,255,0.12)' }}>
              {[{ id: 'all', label: `All (${counts.all})` }, { id: 'approved', label: `Live (${counts.approved})` }, { id: 'pending', label: `Review (${counts.pending})` }, { id: 'rejected', label: `Rejected (${counts.rejected})` }].map(tab => (
                <motion.button key={tab.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setActiveTab(tab.id)}
                  style={{ padding: '8px 20px', borderRadius: '100px', border: 'none', background: activeTab === tab.id ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeTab === tab.id ? '#FFFFFF' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '13px', fontWeight: activeTab === tab.id ? '600' : '400', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                  {tab.label}
                </motion.button>
              ))}
            </div>

            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                {[1,2,3].map(i => <div key={i} style={{ height: '300px', background: 'rgba(255,255,255,0.06)', borderRadius: '20px' }} />)}
              </div>
            ) : filtered.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ background: 'rgba(255,255,255,0.06)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '20px', padding: '5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🏡</div>
                <h3 style={{ color: '#FFFFFF', fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.5rem', marginBottom: '8px' }}>No listings yet</h3>
                <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '24px' }}>Create your first listing and submit it for review</p>
                <motion.button whileHover={{ scale: 1.04, background: '#D4B480' }} whileTap={{ scale: 0.96 }} onClick={openCreate}
                  style={{ background: '#C9A96E', color: '#2C2C2C', border: 'none', padding: '14px 32px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '700', fontFamily: 'DM Sans, sans-serif' }}>
                  <FiPlus size={14} style={{ marginRight: '8px' }} /> Create First Listing
                </motion.button>
              </motion.div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                {filtered.map((listing, i) => {
                  const status = STATUS_CONFIG[listing.status] || STATUS_CONFIG.pending;
                  const img = listing.images?.[0] || 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600';
                  return (
                    <motion.div key={listing._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -4 }}
                      style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', overflow: 'hidden', transition: 'all 0.3s' }}>
                      <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                        <img src={img} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=600'; }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent 60%)' }} />
                        <span style={{ position: 'absolute', top: '12px', left: '12px', background: status.bg, color: status.color, border: `1px solid ${status.border}`, backdropFilter: 'blur(8px)', padding: '4px 12px', borderRadius: '100px', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          {status.icon} {status.label}
                        </span>
                        <span style={{ position: 'absolute', bottom: '12px', left: '12px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', color: '#C9A96E', padding: '3px 10px', borderRadius: '100px', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{listing.type}</span>
                      </div>
                      <div style={{ padding: '18px 20px' }}>
                        <h3 style={{ margin: '0 0 6px', fontSize: '15px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500', lineHeight: 1.3 }}>{listing.title}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
                          <FiMapPin style={{ color: '#C9A96E', fontSize: '11px' }} />
                          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>{listing.city}, {listing.country}</span>
                        </div>
                        {listing.status === 'rejected' && listing.rejectionReason && (
                          <div style={{ background: 'rgba(170,106,106,0.1)', border: '1px solid rgba(170,106,106,0.25)', borderRadius: '10px', padding: '10px 12px', marginBottom: '12px', display: 'flex', gap: '8px' }}>
                            <FiAlertCircle style={{ color: '#D09090', flexShrink: 0, marginTop: '2px' }} size={13} />
                            <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
                              <strong style={{ color: '#D09090' }}>Reason: </strong>{listing.rejectionReason}
                            </p>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
                          <div>
                            <span style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>₹{listing.price?.toLocaleString()}</span>
                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}> / {listing.priceUnit}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {listing.status === 'approved' && (
                              <motion.button whileHover={{ scale: 1.1 }} onClick={() => navigate(`/listing/${listing._id}`)}
                                style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(106,154,106,0.2)', border: '1px solid rgba(106,154,106,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8BCF8B' }}>
                                <FiEye size={14} />
                              </motion.button>
                            )}
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => openEdit(listing)}
                              style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C9A96E' }}>
                              <FiEdit2 size={14} />
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => setDeleteId(listing._id)}
                              style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(170,106,106,0.15)', border: '1px solid rgba(170,106,106,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D09090' }}>
                              <FiTrash2 size={14} />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── BOOKINGS VIEW ── */}
        {activeView === 'bookings' && (
          <div>
            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '2rem' }}>
              {[
                { label: 'Total Bookings', value: hostBookings.length,                                              icon: '📅', color: '#FFFFFF' },
                { label: 'Confirmed',      value: hostBookings.filter(b => b.status === 'confirmed').length,         icon: '✅', color: '#8BCF8B' },
                { label: 'Pending',        value: hostBookings.filter(b => b.status === 'pending').length,           icon: '🔍', color: '#C9A96E' },
                { label: 'Total Revenue',  value: `₹${hostBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + (b.totalPrice || 0), 0).toLocaleString()}`, icon: '💰', color: '#C9A96E' },
              ].map((s, i) => (
                <motion.div key={i} whileHover={{ y: -3 }} style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{s.icon}</div>
                  <div style={{ fontSize: s.label === 'Total Revenue' ? '1.3rem' : '1.8rem', fontWeight: '700', color: s.color, fontFamily: 'Syne, sans-serif' }}>{s.value}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', marginTop: '4px' }}>{s.label}</div>
                </motion.div>
              ))}
            </div>

            {loadingBookings ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[1,2,3].map(i => <div key={i} style={{ height: '140px', background: 'rgba(255,255,255,0.06)', borderRadius: '16px' }} />)}
              </div>
            ) : hostBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '2px dashed rgba(255,255,255,0.15)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📅</div>
                <h3 style={{ color: '#FFFFFF', fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.4rem', marginBottom: '8px' }}>No bookings yet</h3>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px' }}>When travelers book your listings, all their details will appear here.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {hostBookings.map((booking, i) => {
                  const bStatus = BOOKING_STATUS_COLORS[booking.status] || BOOKING_STATUS_COLORS.pending;
                  const img = booking.listing?.images?.[0] || '';
                  const guest = booking.guest;
                  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

                  return (
                    <motion.div key={booking._id}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -2, boxShadow: '0 12px 40px rgba(0,0,0,0.4)' }}
                      style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: `1px solid ${booking.status === 'confirmed' ? 'rgba(106,154,106,0.25)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '20px', overflow: 'hidden', transition: 'all 0.2s' }}>

                      {/* Booking header */}
                      <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '20px', alignItems: 'center' }}>
                        {img && <img src={img} alt="" style={{ width: '80px', height: '64px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }} onError={e => { e.target.style.display = 'none'; }} />}
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '500' }}>
                              {booking.listing?.title || 'Your Listing'}
                            </h3>
                            <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 12px', borderRadius: '100px', background: bStatus.bg, color: bStatus.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                              {booking.status}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                            {booking.listing?.city && `📍 ${booking.listing.city}`}
                            {booking.listing?.type && ` · ${booking.listing.type}`}
                          </p>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <p style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: '#C9A96E', fontFamily: 'Syne, sans-serif' }}>₹{(booking.totalPrice || 0).toLocaleString()}</p>
                          <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                            {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>

                      {/* Booking details */}
                      <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                        {/* LEFT — Traveler details */}
                        <div>
                          <p style={{ margin: '0 0 12px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '700' }}>Traveler Details</p>
                          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #C9A96E, #8B7355)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '14px', flexShrink: 0, fontFamily: 'Syne, serif' }}>
                                {guest?.name?.charAt(0)?.toUpperCase() || '?'}
                              </div>
                              <div>
                                <p style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: '#FFFFFF' }}>{guest?.name || 'Unknown Guest'}</p>
                                <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>Verified Traveler</p>
                              </div>
                            </div>
                            {guest?.email && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiMail size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                                <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{guest.email}</span>
                              </div>
                            )}
                            {guest?.phone && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiPhone size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                                <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{guest.phone}</span>
                              </div>
                            )}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <FiUsers size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                              <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{booking.guests} guest{booking.guests > 1 ? 's' : ''}</span>
                            </div>
                          </div>
                        </div>

                        {/* RIGHT — Booking dates & details */}
                        <div>
                          <p style={{ margin: '0 0 12px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '700' }}>Booking Details</p>
                          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {booking.bookingType === 'timeslot' ? (
                              <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <FiCalendar size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                                  <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Date</p>
                                    <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>{fmtDate(booking.checkIn)}</p>
                                  </div>
                                </div>
                                {booking.timeSlot && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '14px', flexShrink: 0 }}>⏰</span>
                                    <div>
                                      <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Time Slot</p>
                                      <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>{booking.timeSlot}</p>
                                    </div>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <FiCalendar size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                                  <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Check-in</p>
                                    <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>{fmtDate(booking.checkIn)}</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <FiCalendar size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                                  <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Check-out</p>
                                    <p style={{ margin: 0, fontSize: '14px', color: '#FFFFFF', fontWeight: '600' }}>{fmtDate(booking.checkOut)}</p>
                                  </div>
                                </div>
                              </>
                            )}
                            {booking.specialRequests && (
                              <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', padding: '10px 12px' }}>
                                <p style={{ margin: '0 0 4px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Special Request</p>
                                <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>{booking.specialRequests}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Cost breakdown */}
                      {booking.costBreakdown && (
                        <div style={{ padding: '0 24px 20px' }}>
                          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '14px 18px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                            {[
                              { label: 'Base Price', value: `₹${(booking.costBreakdown.basePrice || 0).toLocaleString()}` },
                              { label: 'Service Fee', value: `₹${(booking.costBreakdown.serviceFee || 0).toLocaleString()}` },
                              { label: 'Taxes', value: `₹${(booking.costBreakdown.taxes || 0).toLocaleString()}` },
                              { label: 'Total Paid', value: `₹${(booking.totalPrice || 0).toLocaleString()}`, highlight: true },
                            ].map((s, i) => (
                              <div key={i}>
                                <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</p>
                                <p style={{ margin: '3px 0 0', fontSize: s.highlight ? '16px' : '14px', fontWeight: s.highlight ? '800' : '600', color: s.highlight ? '#C9A96E' : '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── PROFILE VIEW ── */}
        {activeView === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* LEFT — Profile info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Verification status */}
              <div style={{ background: hostProfile.isVerified ? 'rgba(106,154,106,0.12)' : 'rgba(201,169,110,0.1)', border: `1px solid ${hostProfile.isVerified ? 'rgba(106,154,106,0.3)' : 'rgba(201,169,110,0.25)'}`, borderRadius: '16px', padding: '16px 20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '1.5rem' }}>{hostProfile.isVerified ? '✅' : '🔍'}</span>
                <div>
                  <p style={{ margin: 0, fontWeight: '700', color: hostProfile.isVerified ? '#8BCF8B' : '#C9A96E', fontSize: '14px' }}>
                    {hostProfile.isVerified ? 'Verified Host' : hostProfile.verificationStatus === 'pending' ? 'Verification Under Review' : 'Not Yet Verified'}
                  </p>
                  <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                    {hostProfile.isVerified ? 'Your identity is verified' : 'Fill your profile and upload documents'}
                  </p>
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px' }}>
                <h3 style={{ fontFamily: 'Syne, serif', color: '#C9A96E', fontWeight: '400', fontSize: '1rem', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiUser size={16} /> Basic Information
                </h3>
                {[
                  { label: 'Phone Number *', key: 'phone', placeholder: '+91 98765 43210', type: 'tel' },
                  { label: 'Host Bio *', key: 'hostBio', placeholder: 'Tell guests about yourself...', type: 'textarea' },
                  { label: 'Business Name (optional)', key: 'businessName', placeholder: 'Property / business name' },
                  { label: 'Languages (comma separated)', key: 'languages', placeholder: 'English, Hindi' },
                ].map(field => (
                  <div key={field.key} style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                    {field.type === 'textarea' ? (
                      <textarea value={hostProfile[field.key] || ''} onChange={e => setHostProfile(p => ({ ...p, [field.key]: e.target.value }))} placeholder={field.placeholder} rows={3}
                        style={{ ...inputStyle, resize: 'vertical' }}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    ) : (
                      <input type={field.type || 'text'} placeholder={field.placeholder}
                        value={field.key === 'languages' ? (hostProfile.languages || []).join(', ') : (hostProfile[field.key] || '')}
                        onChange={e => setHostProfile(p => ({ ...p, [field.key]: field.key === 'languages' ? e.target.value.split(',').map(l => l.trim()).filter(Boolean) : e.target.value }))}
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    )}
                  </div>
                ))}
              </div>

              <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px' }}>
                <h3 style={{ fontFamily: 'Syne, serif', color: '#C9A96E', fontWeight: '400', fontSize: '1rem', margin: '0 0 20px' }}>💳 Bank Details</h3>
                {[
                  { label: 'Account Number (last 4)', key: 'bankAccount', placeholder: 'XXXX', maxLength: 4 },
                  { label: 'IFSC Code', key: 'ifscCode', placeholder: 'SBIN0001234' },
                ].map(field => (
                  <div key={field.key} style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                    <input type="text" placeholder={field.placeholder} maxLength={field.maxLength} value={hostProfile[field.key] || ''} onChange={e => setHostProfile(p => ({ ...p, [field.key]: e.target.value }))} style={inputStyle}
                      onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  </div>
                ))}
              </div>

              <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }} onClick={handleSaveProfile} disabled={savingProfile}
                style={{ padding: '16px', background: '#C9A96E', color: '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {savingProfile ? 'Saving...' : <><FiShield size={15} /> Save & Submit for Verification</>}
              </motion.button>
            </div>

            {/* RIGHT — Documents */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '24px' }}>
                <h3 style={{ fontFamily: 'Syne, serif', color: '#C9A96E', fontWeight: '400', fontSize: '1rem', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiShield size={16} /> Identity Documents
                </h3>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '20px', lineHeight: 1.6 }}>Upload Aadhaar and PAN for admin verification. Reviewed within 24-48 hours.</p>

                {/* Aadhaar */}
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '12px' }}>Aadhaar Card *</label>
                  <input type="text" placeholder="Last 4 digits (e.g. 5678)" maxLength={4} value={hostProfile.aadhaarNumber || ''} onChange={e => setHostProfile(p => ({ ...p, aadhaarNumber: e.target.value.replace(/\D/g, '') }))} style={{ ...inputStyle, marginBottom: '10px' }}
                    onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  <div style={{ border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '12px', padding: '16px', textAlign: 'center', cursor: 'pointer' }}
                    onClick={() => document.getElementById('aadhaar-upload').click()}>
                    <input id="aadhaar-upload" type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={e => setAadhaarFile(e.target.files[0])} />
                    <FiUpload style={{ color: '#C9A96E', marginBottom: '6px', fontSize: '1.2rem' }} />
                    <p style={{ margin: 0, fontSize: '13px', color: aadhaarFile ? '#C9A96E' : 'rgba(255,255,255,0.4)' }}>
                      {aadhaarFile ? `✅ ${aadhaarFile.name}` : 'Click to upload Aadhaar (JPG/PNG/PDF)'}
                    </p>
                  </div>
                  {aadhaarFile && (
                    <motion.button whileHover={{ scale: 1.02 }} onClick={() => handleUploadDoc(aadhaarFile, 'aadhaar')} disabled={uploadingDocs}
                      style={{ marginTop: '10px', width: '100%', padding: '12px', background: 'rgba(201,169,110,0.2)', border: '1px solid rgba(201,169,110,0.3)', color: '#C9A96E', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600' }}>
                      {uploadingDocs ? 'Uploading...' : '⬆️ Upload Aadhaar'}
                    </motion.button>
                  )}
                </div>

                {/* PAN */}
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '12px' }}>PAN Card (optional)</label>
                  <input type="text" placeholder="PAN (e.g. ABCDE1234F)" maxLength={10} value={hostProfile.panNumber || ''} onChange={e => setHostProfile(p => ({ ...p, panNumber: e.target.value.toUpperCase() }))} style={{ ...inputStyle, marginBottom: '10px' }}
                    onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  <div style={{ border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '12px', padding: '16px', textAlign: 'center', cursor: 'pointer' }}
                    onClick={() => document.getElementById('pan-upload').click()}>
                    <input id="pan-upload" type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={e => setPanFile(e.target.files[0])} />
                    <FiUpload style={{ color: '#C9A96E', marginBottom: '6px', fontSize: '1.2rem' }} />
                    <p style={{ margin: 0, fontSize: '13px', color: panFile ? '#C9A96E' : 'rgba(255,255,255,0.4)' }}>
                      {panFile ? `✅ ${panFile.name}` : 'Click to upload PAN (JPG/PNG/PDF)'}
                    </p>
                  </div>
                  {panFile && (
                    <motion.button whileHover={{ scale: 1.02 }} onClick={() => handleUploadDoc(panFile, 'pan')} disabled={uploadingDocs}
                      style={{ marginTop: '10px', width: '100%', padding: '12px', background: 'rgba(201,169,110,0.2)', border: '1px solid rgba(201,169,110,0.3)', color: '#C9A96E', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600' }}>
                      {uploadingDocs ? 'Uploading...' : '⬆️ Upload PAN'}
                    </motion.button>
                  )}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px' }}>
                <h4 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '14px', margin: '0 0 12px' }}>📋 Verification Process</h4>
                {['1. Fill in your profile + upload Aadhaar', '2. Click Save & Submit for Verification', '3. Admin reviews your documents (24-48 hrs)', '4. ✅ Badge appears on your listings once verified'].map((step, i) => (
                  <p key={i} style={{ margin: '0 0 8px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{step}</p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CREATE / EDIT LISTING FORM MODAL */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 200 }} />
            <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }} transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '100%', maxWidth: '720px', background: 'rgba(12,10,6,0.97)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)', borderRight: 'none', zIndex: 201, overflowY: 'auto', padding: '2rem', fontFamily: 'DM Sans, sans-serif' }}
              onClick={e => e.stopPropagation()}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                  <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '6px' }}>{editingId ? 'Edit Listing' : 'New Listing'}</p>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.8rem', color: '#FFFFFF', margin: 0 }}>
                    {editingId ? 'Update' : 'Create'} <em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Listing</em>
                  </h2>
                </div>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setShowForm(false)}
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', width: '38px', height: '38px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                  <FiX size={18} />
                </motion.button>
              </div>

              <div style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '14px', padding: '14px 18px', marginBottom: '2rem', display: 'flex', gap: '10px' }}>
               
                <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>Your listing will be reviewed by the admin team before going live (24-48 hours).</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <Section title="Basic Information">
                  <FormRow label="Title *">
                    <input style={inputStyle} placeholder="e.g. Cozy Mountain Retreat" value={form.title} onChange={e => handleFormChange('title', e.target.value)}
                      onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  </FormRow>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <FormRow label="Type *">
                      <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} value={form.type} onChange={e => handleFormChange('type', e.target.value)}>
                        {LISTING_TYPES.map(t => <option key={t} value={t} style={{ background: '#1a1a1a' }}>{t}</option>)}
                      </select>
                    </FormRow>
                    <FormRow label="Category">
                      <input style={inputStyle} placeholder="e.g. Villa, Workshop..." value={form.category} onChange={e => handleFormChange('category', e.target.value)}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    </FormRow>
                  </div>
                  <FormRow label="Description *">
                    <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '120px' }} placeholder="Describe your listing..."
                      value={form.description} onChange={e => handleFormChange('description', e.target.value)}
                      onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  </FormRow>
                </Section>

                <Section title="Location">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <FormRow label="City *">
                      <input style={inputStyle} placeholder="e.g. Goa" value={form.city} onChange={e => handleFormChange('city', e.target.value)}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    </FormRow>
                    <FormRow label="Country *">
                      <input style={inputStyle} placeholder="e.g. India" value={form.country} onChange={e => handleFormChange('country', e.target.value)}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    </FormRow>
                  </div>
                </Section>

                <Section title="Pricing & Capacity">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <FormRow label="Price (₹) *">
                      <input style={inputStyle} type="number" placeholder="e.g. 5000" value={form.price} onChange={e => handleFormChange('price', e.target.value)}
                        onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    </FormRow>
                    <FormRow label="Per">
                      <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} value={form.priceUnit} onChange={e => handleFormChange('priceUnit', e.target.value)}>
                        {PRICE_UNITS.map(u => <option key={u} value={u} style={{ background: '#1a1a1a' }}>{u}</option>)}
                      </select>
                    </FormRow>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                    {[{ label: 'Max Guests', key: 'maxGuests' }, { label: 'Bedrooms', key: 'bedrooms' }, { label: 'Bathrooms', key: 'bathrooms' }].map(f => (
                      <FormRow key={f.key} label={f.label}>
                        <input style={inputStyle} type="number" min="0" value={form[f.key]} onChange={e => handleFormChange(f.key, e.target.value)}
                          onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                      </FormRow>
                    ))}
                  </div>
                  <FormRow label="Duration (for Experiences/Packages)">
                    <input style={inputStyle} placeholder="e.g. 3 hours, 5 Days, Half day" value={form.duration} onChange={e => handleFormChange('duration', e.target.value)}
                      onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  </FormRow>
                </Section>

                <Section title="Amenities">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {AMENITY_OPTIONS.map(amenity => {
                      const selected = form.amenities.includes(amenity);
                      return (
                        <motion.button key={amenity} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => toggleAmenity(amenity)}
                          style={{ padding: '7px 16px', borderRadius: '100px', border: `1px solid ${selected ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)'}`, background: selected ? 'rgba(201,169,110,0.15)' : 'transparent', color: selected ? '#C9A96E' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          {selected && <FiCheck size={11} />} {amenity}
                        </motion.button>
                      );
                    })}
                  </div>
                </Section>

                {/* Images */}
                <Section title="Photos (up to 10)">
                  <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleFileSelect} />
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => fileInputRef.current?.click()} disabled={uploadingImages || uploadedImageUrls.length >= 10}
                      style={{ flex: 1, padding: '14px', background: 'rgba(255,255,255,0.07)', border: '2px dashed rgba(201,169,110,0.4)', borderRadius: '14px', cursor: uploadedImageUrls.length >= 10 ? 'not-allowed' : 'pointer', color: '#C9A96E', fontSize: '14px', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
                      <FiUpload size={16} /> {uploadingImages ? 'Uploading...' : uploadedImageUrls.length >= 10 ? 'Max reached' : `Upload from Computer (${uploadedImageUrls.length}/10)`}
                    </motion.button>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <input type="text" placeholder="Or paste image URL..." value={imageUrlInput} onChange={e => setImageUrlInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addImageUrl()}
                      style={{ ...inputStyle, flex: 1 }} onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={addImageUrl}
                      style={{ padding: '12px 18px', background: 'rgba(201,169,110,0.2)', border: '1px solid rgba(201,169,110,0.3)', color: '#C9A96E', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontFamily: 'DM Sans, sans-serif', fontWeight: '600', whiteSpace: 'nowrap' }}>
                      Add URL
                    </motion.button>
                  </div>
                  {uploadedImages.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                      {uploadedImages.map((src, i) => (
                        <div key={i} style={{ position: 'relative', paddingBottom: '75%', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)' }}>
                          <img src={src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                          <motion.button whileHover={{ scale: 1.1 }} onClick={() => removeImage(i)}
                            style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                            <FiX size={10} />
                          </motion.button>
                          {i === 0 && <div style={{ position: 'absolute', bottom: '4px', left: '4px', background: '#C9A96E', color: '#2C2C2C', fontSize: '9px', fontWeight: '700', padding: '2px 6px', borderRadius: '4px' }}>COVER</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </Section>

                <Section title="Tags">
                  <FormRow label="Tags (comma separated)">
                    <input style={inputStyle} placeholder="e.g. Beach, Family, Pool, Luxury" value={form.tags} onChange={e => handleFormChange('tags', e.target.value)}
                      onFocus={e => e.target.style.borderColor = '#C9A96E'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  </FormRow>
                </Section>

                <div style={{ display: 'flex', gap: '12px', paddingBottom: '2rem' }}>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowForm(false)}
                    style={{ flex: 1, padding: '16px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', fontSize: '14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                    Cancel
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.02, background: '#D4B480' }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={submitting || uploadingImages}
                    style={{ flex: 2, padding: '16px', background: (submitting || uploadingImages) ? 'rgba(255,255,255,0.08)' : '#C9A96E', color: (submitting || uploadingImages) ? 'rgba(255,255,255,0.4)' : '#2C2C2C', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: (submitting || uploadingImages) ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    {submitting ? <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '18px', height: '18px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#2C2C2C', borderRadius: '50%' }} /> Submitting...</> : uploadingImages ? 'Waiting for images...' : editingId ? '✏️ Update & Resubmit' : 'Submit for Review'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteId(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', zIndex: 300 }} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'rgba(15,12,8,0.97)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '24px', padding: '32px', maxWidth: '380px', width: '100%', zIndex: 301, textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🗑️</div>
              <h3 style={{ fontFamily: 'Syne, serif', color: '#FFFFFF', fontWeight: '400', fontSize: '1.4rem', marginBottom: '10px' }}>Delete listing?</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '24px' }}>This cannot be undone.</p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setDeleteId(null)}
                  style={{ flex: 1, padding: '13px', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontFamily: 'DM Sans, sans-serif' }}>Cancel</motion.button>
                <motion.button whileHover={{ scale: 1.03, background: '#c0504a' }} whileTap={{ scale: 0.97 }} onClick={() => handleDelete(deleteId)}
                  style={{ flex: 1, padding: '13px', background: '#AA6A6A', color: '#FFFFFF', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.2s' }}>Delete</motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '20px 22px' }}>
      <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1rem', color: '#C9A96E', margin: '0 0 18px', letterSpacing: '0.5px' }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>{children}</div>
    </div>
  );
}

function FormRow({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>{label}</label>
      {children}
    </div>
  );
}
