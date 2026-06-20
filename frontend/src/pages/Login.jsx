import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../features/authSlice';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { Mail, Lock, ArrowRight, Loader2, Sparkles, X, ShieldAlert } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { userInfo, loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Password recovery states
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [receivedToken, setReceivedToken] = useState('');
  const [resetStep, setResetStep] = useState(1); // 1 = request token, 2 = enter token and new pass
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    if (userInfo) {
      if (userInfo.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [userInfo, navigate]);

  useEffect(() => {
    if (error) {
      addToast(error, 'error');
      dispatch(clearError());
    }
  }, [error, addToast, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Please enter both email and password', 'warning');
      return;
    }
    dispatch(login({ email, password }));
  };

  const handleForgotPasswordRequest = async (e) => {
    e.preventDefault();
    if (!resetEmail) {
      addToast('Please enter your email', 'warning');
      return;
    }

    setResetLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: resetEmail });
      addToast('Mock password reset code generated successfully.', 'success');
      setReceivedToken(data.resetToken);
      setResetStep(2);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error requesting reset code', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  const handlePasswordResetConfirm = async (e) => {
    e.preventDefault();
    if (!resetToken || !newPassword) {
      addToast('Please fill out all reset details', 'warning');
      return;
    }

    setResetLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email: resetEmail,
        token: resetToken,
        newPassword: newPassword,
      });
      addToast('Password updated successfully. You can now login.', 'success');
      setResetModalOpen(false);
      // Reset state
      setResetEmail('');
      setResetToken('');
      setNewPassword('');
      setReceivedToken('');
      setResetStep(1);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating password', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 relative">
      <div className="absolute top-10 left-10 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>

      <div className="bg-white dark:bg-darkCard max-w-md w-full border border-slate-200 dark:border-darkBorder rounded-3xl shadow-2xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <Sparkles className="h-6 w-6 text-emerald-500 fill-emerald-500/10" />
            Welcome Back
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sign in to access your dashboard and gigs
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@student.in"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider">Password</label>
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="text-xs font-bold text-emerald-500 hover:text-emerald-600 transition-colors"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-bold rounded-2xl shadow-xl shadow-primary-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-emerald-500 hover:text-emerald-600 transition-colors">
            Sign Up
          </Link>
        </div>
      </div>

      {/* Forgot Password Popup Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white dark:bg-darkCard max-w-md w-full border border-slate-200 dark:border-darkBorder rounded-3xl shadow-2xl p-6 relative space-y-4">
            <button
              onClick={() => {
                setResetModalOpen(false);
                setResetStep(1);
                setResetEmail('');
              }}
              className="absolute top-4 right-4 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-emerald-500" />
              Reset Password
            </h3>

            {resetStep === 1 ? (
              <form onSubmit={handleForgotPasswordRequest} className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter your email address and we will generate a temporary 6-digit mock validation code for you to reset your password.
                </p>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase">Email Address</label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="example@student.in"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {resetLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Request Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordResetConfirm} className="space-y-4">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 dark:border-emerald-800/30 rounded-xl text-center">
                  <p className="text-[11px] font-medium text-slate-450 dark:text-slate-400">Mock Verification Code Generated</p>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 tracking-widest">{receivedToken}</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase">Verification Code</label>
                    <input
                      type="text"
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-center font-bold tracking-widest"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-bold rounded-xl transition-all flex items-center justify-center"
                >
                  {resetLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Confirm New Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
