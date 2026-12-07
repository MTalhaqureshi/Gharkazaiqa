import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      let cached = null;
      try {
        cached = JSON.parse(localStorage.getItem('userInfo'));
      } catch {
        localStorage.removeItem('userInfo');
      }

      if (!cached) {
        setLoading(false);
        return;
      }

      try {
        // Verify HttpOnly cookie session directly against server (checks active & tokenVersion)
        const { data } = await axios.get(`${API}/api/auth/me`, { withCredentials: true });
        const safeUser = {
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
          hostelDetails: data.hostelDetails
        };
        localStorage.setItem('userInfo', JSON.stringify(safeUser));
        setUser(safeUser);
      } catch {
        localStorage.removeItem('userInfo');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    const { data } = await axios.post(`${API}/api/auth/login`, { email, password }, { withCredentials: true });
    const safeUser = {
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
      hostelDetails: data.hostelDetails
    };
    localStorage.setItem('userInfo', JSON.stringify(safeUser));
    setUser(safeUser);
    return safeUser;
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/api/auth/logout`, {}, { withCredentials: true });
    } catch {
      // Ignore network errors during logout cleanup
    }
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  const register = async (userData) => {
    const { data } = await axios.post(`${API}/api/auth/register`, userData, { withCredentials: true });
    const safeUser = {
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
      hostelDetails: data.hostelDetails
    };
    localStorage.setItem('userInfo', JSON.stringify(safeUser));
    setUser(safeUser);
    return safeUser;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
