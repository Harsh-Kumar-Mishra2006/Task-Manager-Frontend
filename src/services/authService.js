// services/authService.js
import api from '../api/api';

const USER_KEY = 'user';
const TOKEN_KEY = 'token';

const saveUser = (user) => {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY); // Clear token on logout
};

const getCachedUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

//signup
const signup = async ({ name, email, password, username, phone, profile } = {}) => {
  const res = await api.post('/api/auth/signup', {
    name,
    email,
    password,
    username,
    phone,
    profile,
  });
  return res.data; 
};

//login
const login = async ({ email, password }) => {
  const res = await api.post('/api/auth/login', { email, password });
  
  const user = res.data?.user || null;
  const token = res.data?.data; // The token is returned inside the 'data' property
  
  if (user) saveUser(user);
  if (token) localStorage.setItem(TOKEN_KEY, token); // Save token!
  
  return { user };
};

//logout
const logout = async () => {
  try {
    await api.post('/api/auth/logout');
  } catch {
    // Ignore network errors during logout
  } finally {
    clearSession();
  }
};

//profile
const getProfile = async () => {
  const res = await api.get('/api/auth/profile');
  const user = res.data?.user || null;
  if (user) saveUser(user);
  return user;
};

//debug
const debugToken = async () => {
  const res = await api.get('/api/auth/debug-token');
  return res.data;
};

const isAuthenticated = () => !!getCachedUser();

export default {
  signup,
  login,
  logout,
  getProfile,
  debugToken,
  getCachedUser,
  isAuthenticated,
  clearSession,
};