import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('nexlock-token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nexlock-user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (accessToken, username) => {
    setToken(accessToken);
    setUser({ username });
    localStorage.setItem('nexlock-token', accessToken);
    localStorage.setItem('nexlock-user', JSON.stringify({ username }));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nexlock-token');
    localStorage.removeItem('nexlock-user');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
