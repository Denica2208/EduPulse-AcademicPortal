import { useState } from 'react';
import { GraduationCap, ShieldCheck, UserCheck, ArrowRight, Lock } from 'lucide-react';
import { UserAccount, UserRole } from '../types/portal';

interface LoginViewProps {
  users: UserAccount[];
  onLogin: (user: UserAccount) => void;
}

export function LoginView({ users, onLogin }: LoginViewProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('Student');
  const [email, setEmail] = useState<string>('elena.popescu@student.ucv.ro');
  const [password, setPassword] = useState<string>('••••••••••');
  const [error, setError] = useState<string>('');

  const handleQuickRole = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
    const match = users.find((u) => u.role === role && u.isActive);
    if (match) setEmail(match.email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      setError('Account not found. Select a quick demo role above or check the email.');
      return;
    }
    if (!found.isActive) {
      setError('This account is disabled by the faculty administrator.');
      return;
    }
    onLogin(found);
  };

  const roleIcons: Record<UserRole, JSX.Element> = {
    Student: <GraduationCap size={18} />,
    Professor: <UserCheck size={18} />,
    Administrator: <ShieldCheck size={18} />,
  };

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-logo-row">
          <div className="logo-mark">
            <GraduationCap size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: '#fff' }}>EduPulse</div>
            <div style={{ fontSize: 11.5, color: '#94a3b8' }}>Academic Management Suite • v3.0</div>
          </div>
        </div>

        <h1 className="login-title">Welcome back</h1>
        <p className="login-subtitle">
          Sign in to access courses, lab submissions, CI testing, and attendance analytics.
        </p>

        <div className="form-label" style={{ color: '#cbd5e1' }}>
          Choose Demo Role
        </div>
        <div className="role-quick-grid">
          {(['Student', 'Professor', 'Administrator'] as UserRole[]).map((role) => (
            <button
              key={role}
              type="button"
              className={`role-quick-btn ${selectedRole === role ? 'active' : ''}`}
              onClick={() => handleQuickRole(role)}
            >
              {roleIcons[role]}
              <span>{role}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>
              Institutional Email
            </label>
            <input
              type="email"
              className="input"
              style={{ background: 'rgba(255,255,255,0.06)', color: '#fff', borderColor: 'rgba(255,255,255,0.14)' }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>
              Password
            </label>
            <input
              type="password"
              className="input"
              style={{ background: 'rgba(255,255,255,0.06)', color: '#fff', borderColor: 'rgba(255,255,255,0.14)' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p style={{ color: '#f87171', fontSize: 13, margin: '0 0 12px' }}>{error}</p>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }}>
            <span>Sign In as {selectedRole}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div
          style={{
            marginTop: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            fontSize: 12,
            color: '#94a3b8',
          }}
        >
          <Lock size={13} />
          <span>JWT Role-Based Auth • ASP.NET Core 8 + React 18</span>
        </div>
      </div>
    </div>
  );
}
