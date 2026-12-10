import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, LogIn, Sparkles } from 'lucide-react';
import { clearAuthError, loginUser, selectAuth } from '../features/auth/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, status, error } = useSelector(selectAuth);

  const [name, setName] = useState('Manali Ghosh');
  const [email, setEmail] = useState('manali.ghosh@tiu.edu.in');
  const [password, setPassword] = useState('redux123');

  const destination = location.state?.from || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, navigate, destination]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ name, email, password }));
  };

  const handleQuickDemo = () => {
    dispatch(
      loginUser({
        name: 'Manali Ghosh',
        email: 'manali.ghosh@tiu.edu.in',
        password: 'demo-session',
      })
    );
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-icon">
          <Lock size={24} />
        </div>
        <h2>Sign In to Continue</h2>
        <p className="auth-subtitle">
          Simulated authentication protects <code>/checkout</code> and <code>/orders</code> routes.
        </p>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Manali Ghosh"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@tiu.edu.in"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 4 characters"
              required
            />
          </div>

          <button type="submit" className="primary-btn full" disabled={status === 'loading'}>
            <LogIn size={16} />
            <span>{status === 'loading' ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="divider-text">
          <span>or</span>
        </div>

        <button
          type="button"
          className="secondary-btn full"
          onClick={handleQuickDemo}
          disabled={status === 'loading'}
        >
          <Sparkles size={15} />
          <span>One-Click Demo Login (Manali Ghosh)</span>
        </button>
      </div>
    </div>
  );
}
