import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminApi, setAdminToken } from '../services/adminApi';

const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const checkAdminSession = useCallback(async () => {
    try {
      const res = await adminApi.getMe();
      if (res?.success && res.admin) {
        setAdmin(res.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdminToken(null);
      setAdmin(null);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminApi.getMe()
      .then((res) => {
        if (!active) return;
        setAdmin(res?.success && res.admin ? res.admin : null);
      })
      .catch(() => {
        if (!active) return;
        setAdminToken(null);
        setAdmin(null);
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (passcode) => {
    const res = await adminApi.login(passcode);
    if (res?.success) {
      if (res.token) setAdminToken(res.token);
      setAdmin(res.admin || { name: 'MealGenie Admin', role: 'mealgenie_admin' });
    }
    return res;
  };

  const logout = async () => {
    await adminApi.logout();
    setAdminToken(null);
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        isAdminLoggedIn: !!admin,
        isAuthLoading,
        login,
        logout,
        checkAdminSession
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
};
