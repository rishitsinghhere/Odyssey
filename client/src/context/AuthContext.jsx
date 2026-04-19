import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── restoring from localStorage ──────────────────
  useEffect(() => {
    const savedUser = localStorage.getItem('odyssey_user');
    const token = localStorage.getItem('odyssey_token');
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
       
        authAPI.getMe().then(res => {
          const fresh = res.data.user;
          localStorage.setItem('odyssey_user', JSON.stringify(fresh));
          setUser(fresh);
        }).catch(() => {
          
          localStorage.removeItem('odyssey_token');
          localStorage.removeItem('odyssey_user');
          setUser(null);
        });
      } catch {
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  // ── Register ─────────────────────────────────────────────────
  const register = async (name, email, password, role = 'traveler') => {
    const res = await authAPI.register(name, email, password, role);
    const { token, user } = res.data;
    localStorage.setItem('odyssey_token', token);
    localStorage.setItem('odyssey_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  // ── Login ─────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await authAPI.login(email, password);
    const { token, user } = res.data;
    localStorage.setItem('odyssey_token', token);
    localStorage.setItem('odyssey_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  // ── Logout ────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('odyssey_token');
    localStorage.removeItem('odyssey_user');
    setUser(null);
  };

  // ── Updating local + server ─────────────────────────────────────
  const updateUser = useCallback(async (updates) => {
    try {
      const res = await authAPI.updateProfile(updates);
      const updated = res.data.user;
      localStorage.setItem('odyssey_user', JSON.stringify(updated));
      setUser(updated);
      return updated;
    } catch (err) {
  
      const updated = { ...user, ...updates };
      localStorage.setItem('odyssey_user', JSON.stringify(updated));
      setUser(updated);
      return updated;
    }
  }, [user]);

  // ── Syncing data (wishlist, checklist, calculator) ───────────────
  const syncData = useCallback(async (data) => {
    if (!user) return;
    try {
      const res = await authAPI.syncData(data);
      const updated = res.data.user;
      localStorage.setItem('odyssey_user', JSON.stringify(updated));
      setUser(updated);
    } catch {
      // Save locally if server unreachable
      const updated = { ...user, ...data };
      localStorage.setItem('odyssey_user', JSON.stringify(updated));
      setUser(updated);
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user, loading,
      register, login, logout,
      updateUser, syncData,
      isAdmin: user?.role === 'admin',
      isHost: user?.role === 'host' || user?.role === 'admin',
      isTraveler: user?.role === 'traveler',
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};