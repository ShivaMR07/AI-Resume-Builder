import { useState, useEffect, useRef } from 'react';
import { apiRequest } from '../services/api';

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('resume-pilot-user') || 'null');
  } catch {
    localStorage.removeItem('resume-pilot-user');
    return null;
  }
}

export function useAuth(notify, setGlobalError) {
  const [token, setToken] = useState(() => localStorage.getItem('resume-pilot-token') || '');
  const [user, setUser] = useState(getStoredUser);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '', fullName: '', targetRole: '' });
  const [authLoading, setAuthLoading] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(Boolean(token));

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    targetRole: '',
    phone: '',
    location: '',
    website: '',
    bio: '',
    byokApiKey: '',
    preferredProvider: 'openai',
  });

  // Google OAuth States
  const [googleConfig, setGoogleConfig] = useState({
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    enabled: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID),
    mode: 'production',
  });
  const [googleLoaded, setGoogleLoaded] = useState(false);
  const googleBtnRef = useRef(null);

  // Sync profile form when user updates
  useEffect(() => {
    if (user?.profile) {
      setProfileForm({
        fullName: user.profile.fullName || '',
        targetRole: user.profile.targetRole || '',
        phone: user.profile.phone || '',
        location: user.profile.location || '',
        website: user.profile.website || '',
        bio: user.profile.bio || '',
        byokApiKey: '',
        preferredProvider: user.profile.preferredProvider || 'openai',
      });
    }
  }, [user]);

  // Handle Google OAuth Redirect & Callback from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectToken = urlParams.get('token');
    const redirectError = urlParams.get('error');

    if (redirectToken) {
      localStorage.setItem('resume-pilot-token', redirectToken);
      setToken(redirectToken);
      window.history.replaceState({}, document.title, window.location.pathname);
      notify('Successfully signed in with Google!');
    } else if (redirectError) {
      setGlobalError(redirectError);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [notify, setGlobalError]);

  // Fetch dynamic Google OAuth Client configuration from backend
  useEffect(() => {
    apiRequest('/auth/google/config')
      .then((cfg) => {
        if (cfg?.clientId) {
          setGoogleConfig(cfg);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch Google auth configuration:', err.message);
      });
  }, []);

  // Validate session on mount or token change
  useEffect(() => {
    if (!token) {
      setSessionLoading(false);
      return;
    }

    let isMounted = true;
    apiRequest('/auth/me', {}, token)
      .then((res) => {
        if (isMounted && res?.user) {
          setUser(res.user);
          localStorage.setItem('resume-pilot-user', JSON.stringify(res.user));
        }
      })
      .catch((err) => {
        if (isMounted) {
          if (err.status === 401) {
            localStorage.removeItem('resume-pilot-token');
            localStorage.removeItem('resume-pilot-user');
            setToken('');
            setUser(null);
          }
        }
      })
      .finally(() => {
        if (isMounted) setSessionLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  // Google Identity Services (GIS) credential handler
  const handleGoogleCredentialResponse = async (response) => {
    setGlobalError('');
    setAuthLoading(true);
    try {
      const res = await apiRequest('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential: response.credential }),
      });
      localStorage.setItem('resume-pilot-token', res.token);
      localStorage.setItem('resume-pilot-user', JSON.stringify(res.user));
      setUser(res.user);
      setToken(res.token);
      setSessionLoading(false);
      notify(`Welcome, ${res.user.profile?.fullName || res.user.username}! Signed in with Google.`);
    } catch (err) {
      setGlobalError(err.message || 'Google authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Render Google Sign-In button via Google Identity Services
  useEffect(() => {
    if (token || user) return;

    let isMounted = true;
    const initGsi = () => {
      if (window.google?.accounts?.id && googleConfig.clientId && googleBtnRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleConfig.clientId,
            callback: handleGoogleCredentialResponse,
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          if (googleBtnRef.current) {
            googleBtnRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              type: 'standard',
              theme: 'outline',
              size: 'large',
              text: 'continue_with',
              shape: 'rectangular',
              logo_alignment: 'left',
              width: 320,
            });
          }
          if (isMounted) setGoogleLoaded(true);
        } catch (err) {
          console.warn('Google Identity Services render error:', err);
        }
      }
    };

    if (window.google?.accounts?.id) {
      initGsi();
    } else {
      const timer = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(timer);
          initGsi();
        }
      }, 250);
      return () => {
        isMounted = false;
        clearInterval(timer);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [token, user, googleConfig.clientId, authMode]);

  // Full Redirect Google OAuth Flow
  const handleGoogleRedirectLogin = async () => {
    setGlobalError('');
    setAuthLoading(true);
    try {
      const res = await apiRequest('/auth/google/url');
      if (res?.url) {
        window.location.href = res.url;
      } else {
        throw new Error('Google authorization URL could not be generated.');
      }
    } catch (err) {
      setGlobalError(err.message);
      setAuthLoading(false);
    }
  };

  // One-click Sandbox Google Login (for dev/testing)
  const handleDevGoogleLogin = async () => {
    setGlobalError('');
    setAuthLoading(true);
    try {
      const res = await apiRequest('/auth/google', {
        method: 'POST',
        body: JSON.stringify({
          mockUser: {
            googleId: '1059784301581_dev_user',
            email: 'alex.rivers.dev@gmail.com',
            name: 'Alex Rivers',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
          },
        }),
      });
      localStorage.setItem('resume-pilot-token', res.token);
      localStorage.setItem('resume-pilot-user', JSON.stringify(res.user));
      setUser(res.user);
      setToken(res.token);
      setSessionLoading(false);
      notify(`Signed in as ${res.user.profile?.fullName || res.user.username} (Google Sandbox).`);
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle email/password authentication
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    setAuthLoading(true);
    try {
      const isRegistration = authMode === 'register';
      const result = await apiRequest(`/auth/${isRegistration ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(authForm),
      });
      localStorage.setItem('resume-pilot-token', result.token);
      localStorage.setItem('resume-pilot-user', JSON.stringify(result.user));
      setUser(result.user);
      setToken(result.token);
      setSessionLoading(false);
      notify(isRegistration ? 'Account created! Welcome to ResumePilot AI.' : 'Signed in successfully.');
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    setGlobalError('');
    try {
      await apiRequest('/auth/logout', { method: 'POST' }, token);
    } catch (err) {
      console.warn('Logout notification error:', err.message);
    }
    localStorage.removeItem('resume-pilot-token');
    localStorage.removeItem('resume-pilot-user');
    setToken('');
    setUser(null);
    notify('Signed out successfully.');
  };

  // Save profile settings
  const saveProfile = async (payloadOrEvent, setBusy) => {
    if (payloadOrEvent && typeof payloadOrEvent.preventDefault === 'function') {
      payloadOrEvent.preventDefault();
    }
    if (setBusy) setBusy(true);
    setGlobalError('');
    try {
      const payload =
        payloadOrEvent && !payloadOrEvent.preventDefault ? payloadOrEvent : profileForm;
      const updated = await apiRequest(
        '/auth/profile',
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
        token
      );
      setUser(updated.user);
      localStorage.setItem('resume-pilot-user', JSON.stringify(updated.user));
      notify('Profile and AI preferences saved.');
      return updated.user;
    } catch (err) {
      setGlobalError(`Failed to save settings: ${err.message}`);
    } finally {
      if (setBusy) setBusy(false);
    }
  };

  return {
    token,
    setToken,
    user,
    setUser,
    authMode,
    setAuthMode,
    authForm,
    setAuthForm,
    authLoading,
    sessionLoading,
    setSessionLoading,
    profileForm,
    setProfileForm,
    googleLoaded,
    googleBtnRef,
    handleAuthSubmit,
    handleLogout,
    handleGoogleRedirectLogin,
    handleDevGoogleLogin,
    saveProfile,
  };
}
