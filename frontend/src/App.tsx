import { useEffect, useState } from 'react';
import {
  ActivityEvent,
  Assignment,
  AttendanceEntry,
  AttendanceStatus,
  GradeDetail,
  Submission,
  UserAccount,
  UserRole,
} from './types/portal';
import {
  SEED_ACTIVITY,
  SEED_ASSIGNMENTS,
  SEED_ATTENDANCE,
  SEED_COURSES,
  SEED_LABS,
  SEED_SUBMISSIONS,
  SEED_USERS,
} from './data/seedData';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { CoursesLabsView } from './components/CoursesLabsView';
import { SubmissionModal } from './components/SubmissionModal';
import { GradingPanel } from './components/GradingPanel';
import { AttendanceView } from './components/AttendanceView';
import { AdminPanel } from './components/AdminPanel';

const STORAGE_KEY = 'edupulse_portal_state_v2';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] !== undefined ? parsed[key] : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => loadState('users', SEED_USERS));
  const [assignments, setAssignments] = useState<Assignment[]>(() =>
    loadState('assignments', SEED_ASSIGNMENTS)
  );
  const [submissions, setSubmissions] = useState<Submission[]>(() =>
    loadState('submissions', SEED_SUBMISSIONS)
  );
  const [attendance, setAttendance] = useState<AttendanceEntry[]>(() =>
    loadState('attendance', SEED_ATTENDANCE)
  );
  const [activity, setActivity] = useState<ActivityEvent[]>(() =>
    loadState('activity', SEED_ACTIVITY)
  );

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => SEED_USERS[0]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [focusedAssignmentId, setFocusedAssignmentId] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ users, assignments, submissions, attendance, activity })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [users, assignments, submissions, attendance, activity]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const logActivity = (actor: string, action: string, category: ActivityEvent['category']) => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, timestamp: 'Just now', actor, action, category },
      ...prev,
    ]);
  };

  const switchDemoRole = (role: UserRole) => {
    const match = users.find((u) => u.role === role && u.isActive);
    if (match) {
      setCurrentUser(match);
      setActiveTab('dashboard');
      notify(`Switched active session to ${role}: ${match.fullName}`);
    }
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(SEED_USERS);
    setAssignments(SEED_ASSIGNMENTS);
    setSubmissions(SEED_SUBMISSIONS);
    setAttendance(SEED_ATTENDANCE);
    setActivity(SEED_ACTIVITY);
    notify('Portal data reset to default seed state.');
  };

  const handleSubmitSolution = (assignmentId: string, fileName: string, fileSizeKb: number) => {
    if (!currentUser) return;
    const asg = assignments.find((a) => a.id === assignmentId);
    const now = new Date();
    const isLate = asg ? now > new Date(asg.deadline) : false;
    const timestamp = now.toISOString().slice(0, 16).replace('T', ' ');

    setSubmissions((prev) => {
      const idx = prev.findIndex(
        (s) => s.assignmentId === assignmentId && s.studentId === currentUser.id
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          fileName,
          fileSizeKb,
          submittedAt: timestamp,
          isLate,
          status: 'Resubmitted',
        };
        return updated;
      }
      return [
        {
          id: `sub-${Date.now()}`,
          assignmentId,
          studentId: currentUser.id,
          studentName: currentUser.fullName,
          studyGroup: currentUser.studyGroup,
          fileName,
          fileSizeKb,
          submittedAt: timestamp,
          isLate,
          status: 'Submitted',
        },
        ...prev,
      ];
    });

    logActivity(currentUser.fullName, `Uploaded ${fileName} for ${asg?.title ?? 'Lab'}`, 'submission');
    notify(`Uploaded ${fileName} (${isLate ? 'Late' : 'On Time'}).`);
  };

  const handleSaveGrade = (submissionId: string, grade: GradeDetail) => {
    const target = submissions.find((s) => s.id === submissionId);
    setSubmissions((prev) =>
      prev.map((s) => (s.id === submissionId ? { ...s, status: 'Graded', grade } : s))
    );
    if (target) {
      logActivity(
        grade.gradedBy,
        `Graded ${target.studentName} (${grade.score} / 10)`,
        'grade'
      );
      notify(`Saved grade ${grade.score} / 10 for ${target.studentName}.`);
    }
  };

  const handleCreateAssignment = (asg: Omit<Assignment, 'id'>) => {
    const created: Assignment = { ...asg, id: `asg-${Date.now()}` };
    setAssignments((prev) => [created, ...prev]);
    if (currentUser) {
      logActivity(currentUser.fullName, `Published assignment: ${created.title}`, 'course');
    }
    notify(`Published "${created.title}".`);
  };

  const handleToggleAttendance = (studentId: string, labNum: number) => {
    const order: AttendanceStatus[] = ['Present', 'Absent', 'Recovered'];
    setAttendance((prev) =>
      prev.map((entry) => {
        if (entry.studentId !== studentId) return entry;
        const curr = entry.labs[labNum] ?? 'Absent';
        const next = order[(order.indexOf(curr) + 1) % order.length];
        return { ...entry, labs: { ...entry.labs, [labNum]: next } };
      })
    );
    notify(`Updated Lab ${labNum} attendance record.`);
  };

  const handleAddUser = (user: Omit<UserAccount, 'id' | 'createdAt' | 'isActive'>) => {
    const created: UserAccount = {
      ...user,
      id: `usr-${Date.now()}`,
      isActive: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [created, ...prev]);
    if (currentUser) {
      logActivity(currentUser.fullName, `Created ${created.role} account: ${created.fullName}`, 'admin');
    }
    notify(`Created account for ${created.fullName}.`);
  };

  const handleToggleUserActive = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)));
    notify('Updated user account status.');
  };

  if (!currentUser) {
    return (
      <LoginView
        users={users}
        onLogin={(u) => {
          setCurrentUser(u);
          setActiveTab('dashboard');
          notify(`Welcome back, ${u.fullName}!`);
        }}
      />
    );
  }

  const pendingCount = submissions.filter((s) => s.status !== 'Graded').length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Overview' },
    { id: 'courses', label: 'Courses & Lab Guides', count: SEED_COURSES.length },
    ...(currentUser.role === 'Student'
      ? [{ id: 'submissions', label: 'Submit Assignments', count: assignments.length }]
      : []),
    ...(currentUser.role === 'Professor'
      ? [{ id: 'grading', label: 'Grading & Gradebook', count: pendingCount }]
      : []),
    { id: 'attendance', label: 'Attendance & Recovery' },
    ...(currentUser.role === 'Administrator'
      ? [{ id: 'admin', label: 'Admin & Users', count: users.length }]
      : []),
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h2>EduPulse</h2>
          <span>Academic Management Portal</span>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span>{item.label}</span>
              {item.count !== undefined && <span className="nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-pill-name">{currentUser.fullName}</div>
            <div className="user-pill-meta">
              {currentUser.role} • {currentUser.studyGroup}
            </div>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={() => setCurrentUser(null)}
          >
            Sign Out / Login Screen
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <h1>
              {navItems.find((n) => n.id === activeTab)?.label ?? 'EduPulse Academic Portal'}
            </h1>
          </div>
          <div className="topbar-actions">
            <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>Quick Role:</span>
            {(['Student', 'Professor', 'Administrator'] as UserRole[]).map((role) => (
              <button
                key={role}
                className={`btn btn-sm ${
                  currentUser.role === role ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => switchDemoRole(role)}
              >
                {role}
              </button>
            ))}
            <button className="btn btn-danger-outline btn-sm" onClick={handleResetDemo}>
              Reset Demo
            </button>
          </div>
        </header>

        <main className="content-container">
          {activeTab === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              courses={SEED_COURSES}
              assignments={assignments}
              submissions={submissions}
              attendance={attendance}
              activity={activity}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesLabsView
              currentUser={currentUser}
              courses={SEED_COURSES}
              labs={SEED_LABS}
              assignments={assignments}
              submissions={submissions}
              onOpenSubmit={(asg) => {
                setFocusedAssignmentId(asg.id);
                setActiveTab('submissions');
              }}
              onCreateAssignment={handleCreateAssignment}
              onNotify={notify}
            />
          )}

          {activeTab === 'submissions' && (
            <SubmissionModal
              currentUser={currentUser}
              assignments={assignments}
              submissions={submissions}
              initialAssignmentId={focusedAssignmentId}
              onSubmitSolution={handleSubmitSolution}
            />
          )}

          {activeTab === 'grading' && (
            <GradingPanel
              assignments={assignments}
              submissions={submissions}
              professorName={currentUser.fullName}
              onSaveGrade={handleSaveGrade}
              onNotify={notify}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView
              currentUser={currentUser}
              attendance={attendance}
              onToggleStatus={handleToggleAttendance}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPanel
              users={users}
              courses={SEED_COURSES}
              onAddUser={handleAddUser}
              onToggleActive={handleToggleUserActive}
            />
          )}
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
