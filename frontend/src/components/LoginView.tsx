import { useState } from 'react';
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

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="brand-badge">EduPulse Portal • v2.0</span>
        <h1 className="login-title">Academic Portal Sign In</h1>
        <p className="login-subtitle">
          Course, Laboratory Submissions, Attendance &amp; Grading Platform
        </p>

        <div className="form-label">Quick Demo Role Login</div>
        <div className="role-quick-grid">
          {(['Student', 'Professor', 'Administrator'] as UserRole[]).map((role) => (
            <button
              key={role}
              type="button"
              className={`role-quick-btn ${selectedRole === role ? 'active' : ''}`}
              onClick={() => handleQuickRole(role)}
            >
              {role}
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

          {error && (
            <p style={{ color: '#dc2626', fontSize: 13, margin: '0 0 12px' }}>{error}</p>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }}>
            Sign In as {selectedRole}
          </button>
        </form>

        <p style={{ marginTop: 18, marginBottom: 0, fontSize: 12, color: '#64748b', textAlign: 'center' }}>
          JWT Role-Based Auth • ASP.NET Core 8 + React 18 TypeScript
        </p>
      </div>
    </div>
  );
}
