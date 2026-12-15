import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  ChevronLeft,
  Check,
  Eye,
  EyeOff,
  LogIn,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const DEMO_QUICK_PROFILES = [
  {
    label: 'Alex R. (9876543210)',
    name: 'Alex Roy',
    phone: '98765 43210',
    email: 'alex.roy@mealgenie.ai'
  },
  {
    label: 'Rahul S. (9830188776)',
    name: 'Rahul Sharma',
    phone: '98301 88776',
    email: 'rahul.s@mealgenie.ai'
  }
];

export const Login = ({ initialMode = 'otp' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    register,
    sendOTP,
    verifyOTP,
    completeSignup,
    forgotPassword,
    resetPassword,
    showToast,
    isLoggedIn,
    currentUser
  } = useApp();

  // Redirect home if already authenticated
  useEffect(() => {
    if (isLoggedIn && currentUser) {
      navigate('/customer', { replace: true });
    }
  }, [isLoggedIn, currentUser, navigate]);

  // View modes: 'otp' (default matching reference), 'signup', 'signin' (password), 'forgot'
  const resolvedInitial = initialMode === 'signup' ? 'signup' : 'otp';
  const [authMode, setAuthMode] = useState(resolvedInitial);

  useEffect(() => {
    if (initialMode === 'signup') {
      setAuthMode('signup');
    } else if (initialMode === 'password') {
      setAuthMode('signin');
    } else {
      setAuthMode('otp');
    }
    setServerError('');
  }, [initialMode]);

  // OTP flow steps: 'email' | 'verify' | 'signup'
  const [otpStep, setOtpStep] = useState('email');

  // Primary OTP Card State (Name + Mobile + Email)
  const [otpName, setOtpName] = useState('');
  const [otpPhone, setOtpPhone] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [signupToken, setSignupToken] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');

  // Fallback complete profile state (if user left name blank on step 1)
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [nameError, setNameError] = useState('');

  // Password Sign In state
  const [passEmail, setPassEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSignInPass, setShowSignInPass] = useState(false);
  const [signInErrors, setSignInErrors] = useState({});

  // Full Sign Up / Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirmPass, setShowRegConfirmPass] = useState(false);
  const [regErrors, setRegErrors] = useState({});

  // Forgot Password state
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'reset'
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotErrors, setForgotErrors] = useState({});

  const digitInputRefs = useRef([]);
  const redirectPath =
    location.state?.from &&
    !['/customer/login', '/customer/signup', '/customer/signin', '/customer/register', '/login', '/signup'].includes(location.state.from)
      ? location.state.from
      : '/customer';

  // 60-Second Cooldown Timer for OTP Resend
  useEffect(() => {
    let timer;
    if (otpStep === 'verify' && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [otpStep, resendTimer]);

  // Focus first OTP digit box when entering verify step
  useEffect(() => {
    if (otpStep === 'verify') {
      setTimeout(() => {
        digitInputRefs.current[0]?.focus();
      }, 150);
    }
  }, [otpStep]);

  const validateEmail = (val) => {
    const trimmed = val.trim();
    if (!trimmed) return 'Please fill out this field.';
    if (!EMAIL_REGEX.test(trimmed)) {
      return 'Please enter a valid email address (e.g., alex@gmail.com).';
    }
    return '';
  };

  const formatPhoneWithPrefix = (rawPhone) => {
    const cleaned = (rawPhone || '').trim();
    if (!cleaned) return '';
    return cleaned.startsWith('+') ? cleaned : `+91 ${cleaned}`;
  };

  // STEP 1 & 2: Send OTP to Email
  const handleSendOTP = async (e) => {
    if (e) e.preventDefault();
    setServerError('');
    const errorMsg = validateEmail(email);
    if (errorMsg) {
      setEmailError(errorMsg);
      return;
    }
    setEmailError('');

    setLoading(true);
    try {
      const normalized = email.trim().toLowerCase();
      const res = await sendOTP(normalized);
      setVerifiedEmail(normalized);
      if (otpName.trim()) setFullName(otpName.trim());
      if (otpPhone.trim()) setPhoneNumber(formatPhoneWithPrefix(otpPhone));
      setOtpStep('verify');
      setResendTimer(res.cooldownSeconds || 60);
      setOtpDigits(['', '', '', '', '', '']);
      if (res.testOtp) {
        console.log('[MealGenie Dev Debug] OTP Code:', res.testOtp);
      }
      showToast('📩 Verification code sent to your email!', 'success');
    } catch (err) {
      setServerError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (resendTimer > 0 || loading) return;
    setServerError('');
    setLoading(true);
    try {
      const res = await sendOTP(verifiedEmail || email.trim().toLowerCase());
      setResendTimer(res.cooldownSeconds || 60);
      setOtpDigits(['', '', '', '', '', '']);
      if (res.testOtp) {
        console.log('[MealGenie Dev Debug] OTP Code:', res.testOtp);
      }
      showToast('🔄 New verification code sent to your email!', 'success');
      digitInputRefs.current[0]?.focus();
    } catch (err) {
      setServerError(err.message || 'Failed to resend code. Please wait.');
    } finally {
      setLoading(false);
    }
  };

  // 6-Digit OTP Input Handlers
  const handleDigitChange = (index, value) => {
    const sanitized = value.replace(/[^0-9]/g, '');

    if (sanitized.length <= 1) {
      const newDigits = [...otpDigits];
      newDigits[index] = sanitized;
      setOtpDigits(newDigits);

      if (sanitized && index < 5) {
        digitInputRefs.current[index + 1]?.focus();
      }

      const code = newDigits.join('');
      if (code.length === 6 && !newDigits.includes('')) {
        handleVerifyOTP(code);
      }
      return;
    }

    const chars = sanitized.slice(0, 6).split('');
    const newDigits = [...otpDigits];
    chars.forEach((c, i) => {
      newDigits[i] = c;
    });
    setOtpDigits(newDigits);

    const nextIndex = Math.min(chars.length, 5);
    digitInputRefs.current[nextIndex]?.focus();

    if (chars.length === 6) {
      handleVerifyOTP(chars.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      digitInputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text').replace(/[^0-9]/g, '');
    if (!pastedText) return;

    const chars = pastedText.slice(0, 6).split('');
    const newDigits = ['', '', '', '', '', ''];
    chars.forEach((char, idx) => {
      newDigits[idx] = char;
    });
    setOtpDigits(newDigits);

    if (chars.length === 6) {
      digitInputRefs.current[5]?.focus();
      handleVerifyOTP(chars.join(''));
    } else {
      digitInputRefs.current[chars.length]?.focus();
    }
  };

  // STEP 3: Verify OTP (auto-completes signup if name was filled on step 1)
  const handleVerifyOTP = async (codeToVerify) => {
    const code = codeToVerify || otpDigits.join('');
    if (code.length < 6) {
      setServerError('Please enter all 6 digits of your verification code.');
      return;
    }

    setServerError('');
    setLoading(true);

    try {
      const targetEmail = verifiedEmail || email.trim().toLowerCase();
      const res = await verifyOTP(targetEmail, code);

      if (res.isNewUser) {
        const providedName = otpName.trim() || fullName.trim();
        if (providedName.length >= 2) {
          const signupRes = await completeSignup({
            name: providedName,
            signupToken: res.signupToken,
            phone: formatPhoneWithPrefix(otpPhone || phoneNumber)
          });
          confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } });
          showToast(`🎉 Welcome to MealGenie, ${signupRes.user?.name || providedName}!`, 'success');
          navigate(redirectPath, { replace: true });
        } else {
          setSignupToken(res.signupToken);
          setOtpStep('signup');
          showToast('✨ Email verified! Enter your name to finish.', 'success');
        }
      } else {
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
        showToast(`🎉 Welcome back to MealGenie, ${res.user?.name || 'foodie'}!`, 'success');
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      setServerError(err.message || 'Verification failed. Please check your code.');
    } finally {
      setLoading(false);
    }
  };

  // Complete Signup fallback if Name wasn't entered before OTP
  const handleCompleteSignup = async (e) => {
    if (e) e.preventDefault();
    setServerError('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setNameError('Please enter your full name (at least 2 characters).');
      return;
    }
    setNameError('');

    setLoading(true);
    try {
      const res = await completeSignup({
        name: fullName.trim(),
        signupToken,
        phone: formatPhoneWithPrefix(phoneNumber)
      });
      confetti({ particleCount: 130, spread: 80, origin: { y: 0.6 } });
      showToast(`🎉 Welcome to MealGenie, ${res.user?.name || fullName}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Failed to complete registration.');
    } finally {
      setLoading(false);
    }
  };

  // Password Sign In Handler
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = {};
    const emailErr = validateEmail(passEmail);
    if (emailErr) errors.email = emailErr;
    if (!password) errors.password = 'Password is required.';
    setSignInErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const res = await login(passEmail.trim().toLowerCase(), password);
      confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });
      showToast(`🎉 Welcome back, ${res.user?.name || 'foodie'}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Full Sign Up / Registration Handler
  const handleRegister = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = {};
    if (!regName.trim() || regName.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }
    const emailErr = validateEmail(regEmail);
    if (emailErr) errors.email = emailErr;

    const cleanPhone = regPhone.replace(/[\s\-()]/g, '');
    if (!cleanPhone || !/^\+?\d{10,15}$/.test(cleanPhone)) {
      errors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!regPassword || regPassword.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (regConfirmPassword !== regPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setRegErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const res = await register({
        name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        phone: formatPhoneWithPrefix(regPhone),
        password: regPassword,
        confirmPassword: regConfirmPassword
      });
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } });
      showToast(`🎉 Welcome to MealGenie, ${res.user?.name || regName.trim()}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Handlers
  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setServerError('');
    const emailErr = validateEmail(forgotEmail);
    if (emailErr) {
      setForgotErrors({ email: emailErr });
      return;
    }
    setForgotErrors({});
    setLoading(true);
    try {
      const res = await forgotPassword(forgotEmail.trim().toLowerCase());
      if (res.testOtp) {
        console.log('[MealGenie Dev Debug] Password Reset OTP:', res.testOtp);
      }
      setForgotStep('reset');
      showToast('📩 Reset code sent to your email!', 'success');
    } catch (err) {
      setServerError(err.message || 'Could not send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setServerError('');
    const errors = {};
    if (!/^\d{6}$/.test(resetOtp.trim())) {
      errors.otp = 'Enter the 6-digit verification code.';
    }
    if (!newPassword || newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters.';
    }
    if (confirmNewPassword !== newPassword) {
      errors.confirmNewPassword = 'Passwords do not match.';
    }
    setForgotErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await resetPassword({
        email: forgotEmail.trim().toLowerCase(),
        otp: resetOtp.trim(),
        newPassword,
        confirmPassword: confirmNewPassword
      });
      showToast('✅ Password reset successful! Please sign in.', 'success');
      setPassEmail(forgotEmail.trim().toLowerCase());
      setPassword('');
      setForgotStep('request');
      setResetOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
      setAuthMode('signin');
    } catch (err) {
      setServerError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Demo Login Handler
  const handleOneClickDemo = async (demo) => {
    setServerError('');
    setLoading(true);
    try {
      let res;
      try {
        res = await login(demo.email, 'mealgenie123');
      } catch {
        res = await register({
          name: demo.name,
          email: demo.email,
          phone: `+91 ${demo.phone}`,
          password: 'mealgenie123',
          confirmPassword: 'mealgenie123'
        });
      }
      confetti({ particleCount: 95, spread: 65, origin: { y: 0.6 } });
      showToast(`🎉 Signed in as ${res?.user?.name || demo.name}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Demo sign in failed. Please check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetModalState = () => {
    setServerError('');
    setEmailError('');
    setSignInErrors({});
    setRegErrors({});
    setForgotErrors({});
    setOtpStep('email');
    setAuthMode('otp');
  };

  // Shared light-card input styles matching reference image
  const labelStyle = {
    display: 'block',
    fontSize: '0.7rem',
    fontWeight: 800,
    color: '#334155',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    marginBottom: '6px'
  };

  const inputWrapStyle = (hasError = false) => ({
    display: 'flex',
    alignItems: 'center',
    background: '#ffffff',
    border: hasError ? '1.5px solid #dc2626' : '1.5px solid #e2ddd3',
    borderRadius: '12px',
    padding: '0 13px',
    height: '44px',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
  });

  const inputFieldStyle = {
    flex: 1,
    width: '100%',
    border: 'none',
    outline: 'none',
    background: 'transparent',
    color: '#0f172a',
    fontSize: '0.9rem',
    fontWeight: 600,
    minWidth: 0
  };

  const primaryBtnStyle = {
    width: '100%',
    height: '46px',
    borderRadius: '999px',
    background: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
    color: '#ffffff',
    fontWeight: 800,
    fontSize: '0.86rem',
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    cursor: loading ? 'not-allowed' : 'pointer',
    border: 'none',
    boxShadow: '0 8px 20px rgba(217, 119, 6, 0.35)',
    opacity: loading ? 0.75 : 1,
    transition: 'transform 0.15s ease, opacity 0.15s ease'
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        background:
          'radial-gradient(circle at 50% 15%, rgba(234, 88, 12, 0.14) 0%, rgba(15, 23, 42, 0.96) 55%, #090b10 100%)'
      }}
    >
      {/* Centered Light Auth Card (matching reference design) */}
      <div
        className="login-light-card"
        style={{
          width: '100%',
          maxWidth: '470px',
          background: '#f7f5f0',
          borderRadius: '26px',
          border: '1px solid rgba(255, 255, 255, 0.45)',
          boxShadow: '0 28px 75px rgba(0, 0, 0, 0.65)',
          color: '#0f172a',
          overflow: 'hidden'
        }}
      >
        {/* Top Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 24px 14px',
            borderBottom: '1px solid #e6e1d6'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                background: '#fde8d3',
                border: '1px solid #f7cfa8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#c25e00',
                flexShrink: 0
              }}
            >
              <Mail size={18} />
            </div>
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                {authMode === 'signup' ? 'Join MealGenie' : 'Welcome Back'}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>
                Secure Email OTP Authentication with Mobile Profile
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetModalState}
            title="Reset form"
            aria-label="Reset form"
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Card Body */}
        <div style={{ padding: '20px 24px 24px' }}>
          {/* Welcome Pill Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 11px',
              borderRadius: '999px',
              background: '#fdf0e2',
              border: '1px solid #f5d0a9',
              color: '#c25e00',
              fontSize: '0.66rem',
              fontWeight: 800,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: '12px'
            }}
          >
            <Sparkles size={12} color="#ea580c" />
            <span>WELCOME BACK TO MEALGENIE AI</span>
          </div>

          {/* Server Error Banner */}
          {serverError && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                padding: '10px 13px',
                borderRadius: '10px',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                marginBottom: '14px',
                lineHeight: 1.4
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{serverError}</span>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 1: EMAIL OTP SIGN IN (MATCHES REFERENCE SCREENSHOT)       */}
          {/* ============================================================== */}
          {authMode === 'otp' && otpStep === 'email' && (
            <div>
              <h1
                style={{
                  fontSize: '1.48rem',
                  fontWeight: 900,
                  color: '#0f172a',
                  letterSpacing: '-0.02em',
                  marginBottom: '4px'
                }}
              >
                Sign In to Your Account
              </h1>
              <p style={{ color: '#475569', fontSize: '0.82rem', marginBottom: '16px', lineHeight: 1.45 }}>
                Enter your name, mobile number, and email to receive your login OTP.
              </p>

              <form onSubmit={handleSendOTP} noValidate>
                {/* Registered Username / Name */}
                <div style={{ marginBottom: '13px' }}>
                  <label htmlFor="otp-name-input" style={labelStyle}>
                    REGISTERED USERNAME / NAME
                  </label>
                  <div style={inputWrapStyle(false)}>
                    <User size={16} color="#94a3b8" style={{ marginRight: '10px', flexShrink: 0 }} />
                    <input
                      id="otp-name-input"
                      type="text"
                      value={otpName}
                      onChange={(e) => setOtpName(e.target.value)}
                      placeholder="e.g. Alex Roy"
                      autoComplete="name"
                      style={inputFieldStyle}
                    />
                  </div>
                </div>

                {/* Mobile Phone Number */}
                <div style={{ marginBottom: '13px' }}>
                  <label htmlFor="otp-phone-input" style={labelStyle}>
                    MOBILE PHONE NUMBER
                  </label>
                  <div style={inputWrapStyle(false)}>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        color: '#334155',
                        paddingRight: '10px',
                        marginRight: '10px',
                        borderRight: '1px solid #e2ddd3',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      IN +91
                    </span>
                    <input
                      id="otp-phone-input"
                      type="tel"
                      value={otpPhone}
                      onChange={(e) => setOtpPhone(e.target.value)}
                      placeholder="98765 43210"
                      autoComplete="tel"
                      style={inputFieldStyle}
                    />
                  </div>
                </div>

                {/* Email Address (for OTP Delivery) */}
                <div style={{ marginBottom: '16px' }}>
                  <label htmlFor="email-input" style={labelStyle}>
                    EMAIL ADDRESS (FOR OTP DELIVERY)
                  </label>
                  <div style={inputWrapStyle(!!emailError)}>
                    <Mail size={16} color="#94a3b8" style={{ marginRight: '10px', flexShrink: 0 }} />
                    <input
                      id="email-input"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError('');
                        if (serverError) setServerError('');
                      }}
                      placeholder="e.g. yourname@gmail.com"
                      autoComplete="email"
                      required
                      style={inputFieldStyle}
                    />
                  </div>
                  {emailError && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginTop: '6px',
                        padding: '4px 10px',
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#b91c1c',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
                      }}
                    >
                      <AlertCircle size={12} /> {emailError}
                    </div>
                  )}
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '6px' }}>
                    Press Enter or click below to receive your 6-digit OTP code via Email.
                  </div>
                </div>

                <button type="submit" disabled={loading} style={primaryBtnStyle}>
                  {loading ? (
                    <>
                      <RefreshCw size={16} className="spin-anim" />
                      <span>SENDING OTP...</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={16} />
                      <span>SEND OTP TO EMAIL</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Fill Chips */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '7px',
                  marginTop: '14px'
                }}
              >
                <span style={{ fontSize: '0.67rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.04em' }}>
                  QUICK FILL:
                </span>
                {DEMO_QUICK_PROFILES.map((profile) => (
                  <button
                    key={profile.email}
                    type="button"
                    onClick={() => {
                      setOtpName(profile.name);
                      setOtpPhone(profile.phone);
                      setEmail(profile.email);
                      setEmailError('');
                      setServerError('');
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: '#fdf0e2',
                      border: '1px solid #f5d0a9',
                      color: '#9a3412',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {profile.label}
                  </button>
                ))}
              </div>

              {/* Create Account & Password Sign In links */}
              <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.8rem', color: '#475569' }}>
                New to MEALGENIE AI?{' '}
                <Link
                  to="/customer/signup"
                  onClick={(e) => {
                    e.preventDefault();
                    setServerError('');
                    setAuthMode('signup');
                    navigate('/customer/signup');
                  }}
                  style={{ color: '#c25e00', fontWeight: 800, textDecoration: 'none' }}
                >
                  Create New Account
                </Link>
              </div>

              <div style={{ textAlign: 'center', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setServerError('');
                    setAuthMode('signin');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Or sign in with Password
                </button>
              </div>

              {/* OR 1-CLICK DEMO ACCOUNTS */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  margin: '16px 0 12px'
                }}
              >
                <div style={{ flex: 1, height: '1px', background: '#e2ddd3' }} />
                <span style={{ fontSize: '0.67rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.05em' }}>
                  OR 1-CLICK DEMO ACCOUNTS
                </span>
                <div style={{ flex: 1, height: '1px', background: '#e2ddd3' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleOneClickDemo(DEMO_QUICK_PROFILES[0])}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '12px',
                    background: '#ffffff',
                    border: '1.5px solid #e2ddd3',
                    color: '#1e293b',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span>Alex Roy</span> <span>🍕</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleOneClickDemo(DEMO_QUICK_PROFILES[1])}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '12px',
                    background: '#ffffff',
                    border: '1.5px solid #e2ddd3',
                    color: '#1e293b',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span>Rahul S.</span> <span>🍔</span>
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 1B: VERIFY 6-DIGIT OTP CODE                               */}
          {/* ============================================================== */}
          {authMode === 'otp' && otpStep === 'verify' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setOtpStep('email');
                  setServerError('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: 0,
                  marginBottom: '12px'
                }}
              >
                <ChevronLeft size={15} /> Change email address
              </button>

              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
                  Verify Your Code
                </h2>
                <p style={{ color: '#475569', fontSize: '0.82rem' }}>
                  Enter the 6-digit code sent to <strong style={{ color: '#0f172a' }}>{verifiedEmail}</strong>
                </p>
              </div>

              <div
                style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '18px' }}
                onPaste={handlePaste}
              >
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (digitInputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    style={{
                      width: '44px',
                      height: '52px',
                      textAlign: 'center',
                      fontSize: '1.35rem',
                      fontWeight: 900,
                      borderRadius: '12px',
                      background: '#ffffff',
                      border: digit ? '2px solid #ea580c' : '1.5px solid #e2ddd3',
                      color: '#0f172a',
                      outline: 'none'
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleVerifyOTP()}
                disabled={loading || otpDigits.join('').length < 6}
                style={{
                  ...primaryBtnStyle,
                  opacity: loading || otpDigits.join('').length < 6 ? 0.6 : 1,
                  marginBottom: '14px'
                }}
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="spin-anim" />
                    <span>VERIFYING CODE...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    <span>VERIFY &amp; SIGN IN</span>
                  </>
                )}
              </button>

              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '12px',
                  background: '#ffffff',
                  border: '1px solid #e2ddd3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.78rem'
                }}
              >
                <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={14} color="#d97706" /> Valid for 5 mins
                </span>
                {resendTimer > 0 ? (
                  <span style={{ color: '#64748b', fontWeight: 600 }}>
                    Resend in <strong style={{ color: '#c25e00' }}>{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={loading}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#c25e00',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <RefreshCw size={13} /> Resend OTP
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 1C: COMPLETE NAME IF SKIPPED BEFORE OTP                   */}
          {/* ============================================================== */}
          {authMode === 'otp' && otpStep === 'signup' && (
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
                Complete Your Profile
              </h2>
              <p style={{ color: '#475569', fontSize: '0.82rem', marginBottom: '16px' }}>
                Your email <strong>{verifiedEmail}</strong> is verified. Enter your name to continue.
              </p>

              <form onSubmit={handleCompleteSignup}>
                <div style={{ marginBottom: '14px' }}>
                  <label htmlFor="signup-name" style={labelStyle}>
                    FULL NAME *
                  </label>
                  <div style={inputWrapStyle(!!nameError)}>
                    <User size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="signup-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      placeholder="e.g. Alex Roy"
                      autoFocus
                      style={inputFieldStyle}
                    />
                  </div>
                  {nameError && <div style={{ color: '#b91c1c', fontSize: '0.74rem', marginTop: '4px' }}>{nameError}</div>}
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="signup-phone" style={labelStyle}>
                    MOBILE PHONE NUMBER
                  </label>
                  <div style={inputWrapStyle(false)}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#334155', paddingRight: '10px', marginRight: '10px', borderRight: '1px solid #e2ddd3' }}>
                      IN +91
                    </span>
                    <input
                      id="signup-phone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="98765 43210"
                      style={inputFieldStyle}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} style={primaryBtnStyle}>
                  <Check size={16} />
                  <span>{loading ? 'CREATING ACCOUNT...' : 'FINISH & ENTER HOME'}</span>
                </button>
              </form>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 2: CREATE NEW ACCOUNT (SIGN UP WITH PASSWORD)             */}
          {/* ============================================================== */}
          {authMode === 'signup' && (
            <div>
              <h1 style={{ fontSize: '1.48rem', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
                Create Your Account
              </h1>
              <p style={{ color: '#475569', fontSize: '0.82rem', marginBottom: '14px' }}>
                Register below to start ordering from live MealGenie cloud kitchens.
              </p>

              <form onSubmit={handleRegister} noValidate>
                <div style={{ marginBottom: '11px' }}>
                  <label htmlFor="reg-name" style={labelStyle}>FULL NAME *</label>
                  <div style={inputWrapStyle(!!regErrors.name)}>
                    <User size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="reg-name"
                      type="text"
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        if (regErrors.name) setRegErrors(p => ({ ...p, name: '' }));
                      }}
                      placeholder="e.g. Alex Roy"
                      style={inputFieldStyle}
                    />
                  </div>
                  {regErrors.name && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{regErrors.name}</div>}
                </div>

                <div style={{ marginBottom: '11px' }}>
                  <label htmlFor="reg-email" style={labelStyle}>EMAIL ADDRESS *</label>
                  <div style={inputWrapStyle(!!regErrors.email)}>
                    <Mail size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="reg-email"
                      type="email"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        if (regErrors.email) setRegErrors(p => ({ ...p, email: '' }));
                      }}
                      placeholder="e.g. yourname@gmail.com"
                      style={inputFieldStyle}
                    />
                  </div>
                  {regErrors.email && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{regErrors.email}</div>}
                </div>

                <div style={{ marginBottom: '11px' }}>
                  <label htmlFor="reg-phone" style={labelStyle}>MOBILE PHONE NUMBER *</label>
                  <div style={inputWrapStyle(!!regErrors.phone)}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#334155', paddingRight: '10px', marginRight: '10px', borderRight: '1px solid #e2ddd3' }}>
                      IN +91
                    </span>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => {
                        setRegPhone(e.target.value);
                        if (regErrors.phone) setRegErrors(p => ({ ...p, phone: '' }));
                      }}
                      placeholder="98765 43210"
                      style={inputFieldStyle}
                    />
                  </div>
                  {regErrors.phone && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{regErrors.phone}</div>}
                </div>

                <div style={{ marginBottom: '11px' }}>
                  <label htmlFor="reg-password" style={labelStyle}>PASSWORD *</label>
                  <div style={inputWrapStyle(!!regErrors.password)}>
                    <Lock size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="reg-password"
                      type={showRegPass ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (regErrors.password) setRegErrors(p => ({ ...p, password: '' }));
                      }}
                      placeholder="Minimum 6 characters"
                      style={inputFieldStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass(v => !v)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}
                    >
                      {showRegPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {regErrors.password && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{regErrors.password}</div>}
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label htmlFor="reg-confirm-password" style={labelStyle}>CONFIRM PASSWORD *</label>
                  <div style={inputWrapStyle(!!regErrors.confirmPassword)}>
                    <Lock size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="reg-confirm-password"
                      type={showRegConfirmPass ? 'text' : 'password'}
                      value={regConfirmPassword}
                      onChange={(e) => {
                        setRegConfirmPassword(e.target.value);
                        if (regErrors.confirmPassword) setRegErrors(p => ({ ...p, confirmPassword: '' }));
                      }}
                      placeholder="Re-enter your password"
                      style={inputFieldStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirmPass(v => !v)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}
                    >
                      {showRegConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {regErrors.confirmPassword && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{regErrors.confirmPassword}</div>}
                </div>

                <button type="submit" disabled={loading} style={primaryBtnStyle}>
                  {loading ? 'CREATING ACCOUNT...' : 'REGISTER / SIGN UP'}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.8rem', color: '#475569' }}>
                Already have an account?{' '}
                <Link
                  to="/customer/login"
                  onClick={(e) => {
                    e.preventDefault();
                    setServerError('');
                    setAuthMode('otp');
                    navigate('/customer/login');
                  }}
                  style={{ color: '#c25e00', fontWeight: 800, textDecoration: 'none' }}
                >
                  Sign In with Email OTP
                </Link>
                {' '}or{' '}
                <button
                  type="button"
                  onClick={() => {
                    setServerError('');
                    setAuthMode('signin');
                  }}
                  style={{ background: 'none', border: 'none', color: '#0f172a', fontWeight: 800, cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
                >
                  Password
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 3: SIGN IN WITH PASSWORD + FORGOT PASSWORD LINK           */}
          {/* ============================================================== */}
          {authMode === 'signin' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setServerError('');
                  setAuthMode('otp');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: 0,
                  marginBottom: '12px'
                }}
              >
                <ChevronLeft size={15} /> Back to Email OTP Sign In
              </button>

              <h1 style={{ fontSize: '1.48rem', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
                Password Sign In
              </h1>
              <p style={{ color: '#475569', fontSize: '0.82rem', marginBottom: '16px' }}>
                Sign in using your registered email address and password.
              </p>

              <form onSubmit={handlePasswordLogin} noValidate>
                <div style={{ marginBottom: '13px' }}>
                  <label htmlFor="signin-email" style={labelStyle}>EMAIL ADDRESS</label>
                  <div style={inputWrapStyle(!!signInErrors.email)}>
                    <Mail size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="signin-email"
                      type="email"
                      value={passEmail}
                      onChange={(e) => {
                        setPassEmail(e.target.value);
                        if (signInErrors.email) setSignInErrors(p => ({ ...p, email: '' }));
                      }}
                      placeholder="you@gmail.com"
                      style={inputFieldStyle}
                    />
                  </div>
                  {signInErrors.email && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{signInErrors.email}</div>}
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label htmlFor="signin-password" style={{ ...labelStyle, marginBottom: 0 }}>PASSWORD</label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(passEmail);
                        setForgotStep('request');
                        setForgotErrors({});
                        setServerError('');
                        setAuthMode('forgot');
                      }}
                      style={{ background: 'none', border: 'none', color: '#c25e00', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div style={inputWrapStyle(!!signInErrors.password)}>
                    <Lock size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                    <input
                      id="signin-password"
                      type={showSignInPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (signInErrors.password) setSignInErrors(p => ({ ...p, password: '' }));
                      }}
                      placeholder="Enter your password"
                      style={inputFieldStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPass(v => !v)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}
                    >
                      {showSignInPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {signInErrors.password && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{signInErrors.password}</div>}
                </div>

                <button type="submit" disabled={loading} style={primaryBtnStyle}>
                  <LogIn size={16} />
                  <span>{loading ? 'SIGNING IN...' : 'SIGN IN'}</span>
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.8rem', color: '#475569' }}>
                New to MEALGENIE AI?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setServerError('');
                    setAuthMode('signup');
                  }}
                  style={{ background: 'none', border: 'none', color: '#c25e00', fontWeight: 800, cursor: 'pointer', padding: 0 }}
                >
                  Create New Account
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 4: FORGOT PASSWORD FLOW                                   */}
          {/* ============================================================== */}
          {authMode === 'forgot' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setServerError('');
                  setAuthMode('signin');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: 0,
                  marginBottom: '12px'
                }}
              >
                <ChevronLeft size={15} /> Back to Password Sign In
              </button>

              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
                Reset Your Password
              </h2>
              <p style={{ color: '#475569', fontSize: '0.82rem', marginBottom: '16px' }}>
                {forgotStep === 'request'
                  ? 'Enter your registered email to receive a 6-digit password reset code.'
                  : `Enter the 6-digit code sent to ${forgotEmail} and choose a new password.`}
              </p>

              {forgotStep === 'request' ? (
                <form onSubmit={handleForgotRequest} noValidate>
                  <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="forgot-email" style={labelStyle}>REGISTERED EMAIL ADDRESS</label>
                    <div style={inputWrapStyle(!!forgotErrors.email)}>
                      <Mail size={16} color="#94a3b8" style={{ marginRight: '10px' }} />
                      <input
                        id="forgot-email"
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => {
                          setForgotEmail(e.target.value);
                          setForgotErrors({});
                        }}
                        placeholder="you@gmail.com"
                        style={inputFieldStyle}
                      />
                    </div>
                    {forgotErrors.email && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{forgotErrors.email}</div>}
                  </div>
                  <button type="submit" disabled={loading} style={primaryBtnStyle}>
                    {loading ? 'SENDING CODE...' : 'SEND RESET CODE'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} noValidate>
                  <div style={{ marginBottom: '12px' }}>
                    <label htmlFor="reset-otp" style={labelStyle}>6-DIGIT RESET CODE</label>
                    <div style={inputWrapStyle(!!forgotErrors.otp)}>
                      <input
                        id="reset-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={resetOtp}
                        onChange={(e) => {
                          setResetOtp(e.target.value.replace(/[^0-9]/g, ''));
                          setForgotErrors(p => ({ ...p, otp: '' }));
                        }}
                        placeholder="123456"
                        style={{ ...inputFieldStyle, letterSpacing: '0.25em', fontWeight: 800 }}
                      />
                    </div>
                    {forgotErrors.otp && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{forgotErrors.otp}</div>}
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label htmlFor="reset-new-pass" style={labelStyle}>NEW PASSWORD</label>
                    <div style={inputWrapStyle(!!forgotErrors.newPassword)}>
                      <input
                        id="reset-new-pass"
                        type="password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setForgotErrors(p => ({ ...p, newPassword: '' }));
                        }}
                        placeholder="Minimum 6 characters"
                        style={inputFieldStyle}
                      />
                    </div>
                    {forgotErrors.newPassword && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{forgotErrors.newPassword}</div>}
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="reset-confirm-pass" style={labelStyle}>CONFIRM NEW PASSWORD</label>
                    <div style={inputWrapStyle(!!forgotErrors.confirmNewPassword)}>
                      <input
                        id="reset-confirm-pass"
                        type="password"
                        value={confirmNewPassword}
                        onChange={(e) => {
                          setConfirmNewPassword(e.target.value);
                          setForgotErrors(p => ({ ...p, confirmNewPassword: '' }));
                        }}
                        placeholder="Re-enter new password"
                        style={inputFieldStyle}
                      />
                    </div>
                    {forgotErrors.confirmNewPassword && <div style={{ color: '#b91c1c', fontSize: '0.73rem', marginTop: '3px' }}>{forgotErrors.confirmNewPassword}</div>}
                  </div>
                  <button type="submit" disabled={loading} style={primaryBtnStyle}>
                    {loading ? 'UPDATING PASSWORD...' : 'UPDATE PASSWORD'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
