import { useState } from 'react';
import { Course, UserAccount, UserRole } from '../types/portal';

interface AdminPanelProps {
  users: UserAccount[];
  courses: Course[];
  onAddUser: (user: Omit<UserAccount, 'id' | 'createdAt' | 'isActive'>) => void;
  onToggleActive: (userId: string) => void;
}

export function AdminPanel({ users, courses, onAddUser, onToggleActive }: AdminPanelProps) {
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Student');
  const [studyGroup, setStudyGroup] = useState('CEN 4.S2 B');

  const filtered = users.filter((u) => roleFilter === 'ALL' || u.role === roleFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    onAddUser({
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      studyGroup: role === 'Student' ? studyGroup : 'Faculty',
    });
    setFullName('');
    setEmail('');
  };

  return (
    <div>
      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">User Accounts Directory ({filtered.length})</h3>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="Student">Students</option>
              <option value="Professor">Professors</option>
              <option value="Administrator">Administrators</option>
            </select>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name &amp; Email</th>
                  <th>Role</th>
                  <th>Group</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.fullName}</strong>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{u.email}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'Professor'
                            ? 'badge-purple'
                            : u.role === 'Administrator'
                            ? 'badge-amber'
                            : 'badge-blue'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>{u.studyGroup}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onToggleActive(u.id)}
                      >
                        {u.isActive ? 'Disable' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Create New User Account</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                placeholder="e.g., Stefan Georgescu"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Institutional Email</label>
              <input
                type="email"
                className="input"
                placeholder="name@student.ucv.ro"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="select" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                <option value="Student">Student</option>
                <option value="Professor">Professor</option>
                <option value="Administrator">Administrator</option>
              </select>
            </div>
            {role === 'Student' && (
              <div className="form-group">
                <label className="form-label">Study Group</label>
                <select className="select" value={studyGroup} onChange={(e) => setStudyGroup(e.target.value)}>
                  <option value="CEN 4.S2 B">CEN 4.S2 B</option>
                  <option value="CEN 4.S1 A">CEN 4.S1 A</option>
                </select>
              </div>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              + Add User Account
            </button>
          </form>

          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />
          <h4 style={{ margin: '0 0 10px' }}>Active Course Allocations</h4>
          {courses.map((c) => (
            <div
              key={c.id}
              style={{
                padding: '8px 10px',
                background: '#f8fafc',
                borderRadius: 8,
                marginBottom: 8,
                fontSize: 12.5,
              }}
            >
              <strong>
                {c.code} – {c.name}
              </strong>
              <div style={{ color: '#64748b' }}>
                {c.professorName} • Groups: {c.groups.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
