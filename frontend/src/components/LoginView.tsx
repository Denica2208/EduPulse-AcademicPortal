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
      setError('Account not found. Choose a role above or verify your email.');
      return;
    }
    if (!found.isActive) {
      setError('This account is disabled by the faculty administrator.');
      return;
    }
    onLogin(found);
  };

  const roleIcons: Record<UserRole, JSX.Element> = {
    Student: <GraduationCap size={16} />,
    Professor: <UserCheck size={16} />,
    Administrator: <ShieldCheck size={16} />,
  };

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-logo-row">
          <div className="logo-mark">
            <GraduationCap size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>EduPulse</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>University Course &amp; Lab Portal</div>
          </div>
        </div>

        <h1 className="login-title">Sign in</h1>
        <p className="login-subtitle">Select a role or sign in with your institutional account.</p>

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
            <label className="form-label">Institutional Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p style={{ color: 'var(--danger)', fontSize: 12.5, margin: '0 0 10px' }}>{error}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px' }}>
            <span>Continue as {selectedRole}</span>
            <ArrowRight size={15} />
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            fontSize: 11.5,
            color: 'var(--muted)',
          }}
        >
          <Lock size={12} />
          <span>Role-Based JWT Authentication • ASP.NET Core 8</span>
        </div>
      </div>
    </div>
  );
}
