import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('odyssey_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── AUTH ──────────────────────────────────────────────────────
export const authAPI = {
  register:      (name, email, password, role) => api.post('/auth/register', { name, email, password, role }),
  login:         (email, password)             => api.post('/auth/login', { email, password }),
  getMe:         ()                            => api.get('/auth/me'),
  updateProfile: (data)                        => api.put('/auth/update', data),
};

// ── LISTINGS ──────────────────────────────────────────────────
export const listingAPI = {
  getAll:  (params) => api.get('/listings', { params }),
  getOne:  (id)     => api.get(`/listings/${id}`),
  create:  (data)   => api.post('/listings', data),
  update:  (id, data) => api.put(`/listings/${id}`, data),
  delete:  (id)     => api.delete(`/listings/${id}`),
  compare: (ids)    => api.get(`/listings/compare?ids=${ids.join(',')}`),
};

// ── BOOKINGS ──────────────────────────────────────────────────
export const bookingAPI = {
  create:       (data) => api.post('/bookings', data),
  getMy:        ()     => api.get('/bookings/my'),
  getHost:      ()     => api.get('/bookings/host'),
  getOne:       (id)   => api.get(`/bookings/${id}`),
  updateStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
  cancel:       (id)         => api.put(`/bookings/${id}/cancel`),
};

// ── REVIEWS ───────────────────────────────────────────────────
export const reviewAPI = {
  create:     (data)       => api.post('/reviews', data),
  getForListing: (listingId) => api.get(`/reviews/listing/${listingId}`),
  delete:     (id)         => api.delete(`/reviews/${id}`),
};

// ── TRIPS ─────────────────────────────────────────────────────
export const tripsAPI = {
  getAll:           ()       => api.get('/trips'),
  create:          (data)   => api.post('/trips', data),
  updateChecklist: (id, data) => api.put(`/trips/${id}/checklist`, data),
  saveChecklist:   (checklist) => api.post('/trips/save-checklist', { checklist }), // ← new
};


// ── ADMIN ─────────────────────────────────────────────────────
export const adminAPI = {
  getStats:       () => api.get('/admin/stats'),
  getPending:     () => api.get('/admin/listings/pending'),
  getAllListings:  () => api.get('/admin/listings/all'),
  getAllUsers:     () => api.get('/admin/users'),
  approveListing: (id)         => api.put(`/admin/listings/${id}/approve`),
  rejectListing:  (id, reason) => api.put(`/admin/listings/${id}/reject`, { reason }),
  deleteListing:  (id)         => api.delete(`/admin/listings/${id}`),
  // Host verification
  getPendingHosts: ()           => api.get('/host-verify/pending'),
  getAllHosts:      ()           => api.get('/host-verify/all-hosts'),
  verifyHost:      (userId)     => api.put(`/host-verify/verify/${userId}`),
  rejectHost:      (userId, reason) => api.put(`/host-verify/reject/${userId}`, { reason }),
};

// ── HOST LISTINGS ─────────────────────────────────────────────
export const hostAPI = {
  getMyListings:  ()       => api.get('/host/my-listings'),
  createListing:  (data)   => api.post('/host/create', data),
  updateListing:  (id, data) => api.put(`/host/${id}`, data),
  deleteListing:  (id)     => api.delete(`/host/${id}`),
};

// ── HOST VERIFICATION ─────────────────────────────────────────
export const hostVerifyAPI = {
  getProfile:   ()             => api.get('/host-verify/profile'),
  updateProfile: (data)        => api.put('/host-verify/profile', data),
  uploadDoc:    (formData)     => api.post('/host-verify/upload-doc', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// ── IMAGE UPLOAD (for host listings) ─────────────────────────
export const uploadImages = async (files) => {
  const formData = new FormData();
  files.forEach(file => formData.append('images', file));
  const res = await api.post('/host/upload-images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.urls;
};

export default api;

