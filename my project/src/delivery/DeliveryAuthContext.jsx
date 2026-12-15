import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { deliveryApi, setPartnerToken } from '../services/deliveryApi';

const DeliveryAuthContext = createContext();

export const DeliveryAuthProvider = ({ children }) => {
  const [partner, setPartner] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const refreshPartnerSession = useCallback(async () => {
    try {
      const res = await deliveryApi.getPartnerMe();
      if (res?.success && res.partner) {
        setPartner(res.partner);
      } else {
        setPartner(null);
      }
    } catch {
      setPartnerToken(null);
      setPartner(null);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    deliveryApi.getPartnerMe()
      .then((res) => {
        if (!active) return;
        setPartner(res?.success && res.partner ? res.partner : null);
      })
      .catch(() => {
        if (!active) return;
        setPartnerToken(null);
        setPartner(null);
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sendOtp = async (phone) => deliveryApi.sendPartnerOtp(phone);

  const verifyOtp = async (phone, otp) => {
    const res = await deliveryApi.verifyPartnerOtp(phone, otp);
    if (res?.success && res.partner) {
      if (res.token) setPartnerToken(res.token);
      setPartner(res.partner);
    }
    return res;
  };

  const logout = async () => {
    await deliveryApi.logoutPartner();
    setPartnerToken(null);
    setPartner(null);
  };

  return (
    <DeliveryAuthContext.Provider
      value={{
        partner,
        setPartner,
        isPartnerLoggedIn: !!partner,
        isAuthLoading,
        sendOtp,
        verifyOtp,
        logout,
        refreshPartnerSession
      }}
    >
      {children}
    </DeliveryAuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useDeliveryAuth = () => {
  const ctx = useContext(DeliveryAuthContext);
  if (!ctx) {
    throw new Error('useDeliveryAuth must be used inside DeliveryAuthProvider');
  }
  return ctx;
};
