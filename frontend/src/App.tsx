import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Upload,
} from 'lucide-react';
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
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { AnnouncementItem, AnnouncementsView } from './components/AnnouncementsView';
import { CodeAnalyzerView } from './components/CodeAnalyzerView';

const STORAGE_KEY = 'edupulse_portal_state_v3';
const API_BASE_URL = 'http://localhost:5000';

const SEED_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-1',
    author: 'Dr. Mihai Vasilescu',
    role: 'Professor',
    courseCode: 'CEN-401',
    title: 'Final Report & Live Demonstration Guidelines',
    body: 'For the Final Report (40% of final grade), ensure your GitHub repository shows clear branching traceability, passing GitHub Actions CI, and a working full-stack demo.',
    pinned: true,
    postedAt: 'Today, 10:00',
    replies: [
      {
        id: 'rep-1',
        author: 'Elena Popescu',
        text: 'Can we demonstrate the app running locally with Swagger + React connected?',
        at: 'Today, 11:15',
      },
      {
        id: 'rep-2',
        author: 'Dr. Mihai Vasilescu',
        text: 'Yes, showing live API health, Swagger docs, and unit tests passing is ideal.',
        at: 'Today, 11:30',
      },
    ],
  },
  {
    id: 'ann-2',
    author: 'Dr. Cristina Albu',
    role: 'Professor',
    courseCode: 'CEN-404',
    title: 'Lab Recovery Session Scheduled for Dec 4',
    body: 'Students with lab attendance below 75% can attend the recovery session in Room C12 at 16:00 to regain exam eligibility.',
    pinned: false,
    postedAt: 'Yesterday, 16:45',
    replies: [],
  },
];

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
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() =>
    loadState('announcements', SEED_ANNOUNCEMENTS)
  );

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => SEED_USERS[0]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [courseSubTab, setCourseSubTab] = useState<'labs' | 'submissions' | 'attendance' | 'announcements'>('labs');
  const [evalSubTab, setEvalSubTab] = useState<'gradebook' | 'ci' | 'analytics'>('gradebook');
  const [focusedAssignmentId, setFocusedAssignmentId] = useState<string | undefined>(undefined);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showNotifs, setShowNotifs] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [toast, setToast] = useState<string>('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ users, assignments, submissions, attendance, activity, announcements })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [users, assignments, submissions, attendance, activity, announcements]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const logActivity = (actor: string, action: string, category: ActivityEvent['category']) => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, timestamp: 'Just now', actor, action, category },
      ...prev,
    ]);
    setUnreadCount((c) => c + 1);
  };

  const switchDemoRole = (role: UserRole) => {
    const match = users.find((u) => u.role === role && u.isActive);
    if (match) {
      setCurrentUser(match);
      setActiveTab('dashboard');
      setEvalSubTab(role === 'Professor' ? 'gradebook' : 'analytics');
      notify(`Switched role to ${role} (${match.fullName})`);
    }
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(SEED_USERS);
    setAssignments(SEED_ASSIGNMENTS);
    setSubmissions(SEED_SUBMISSIONS);
    setAttendance(SEED_ATTENDANCE);
    setActivity(SEED_ACTIVITY);
    setAnnouncements(SEED_ANNOUNCEMENTS);
    notify('Portal reset to default seed state.');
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
      logActivity(grade.gradedBy, `Graded ${target.studentName} (${grade.score} / 10)`, 'grade');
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
    notify(`Updated Lab ${labNum} attendance.`);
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
    notify('Updated account status.');
  };

  const handlePostAnnouncement = (title: string, courseCode: string, body: string, pinned: boolean) => {
    if (!currentUser) return;
    const item: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      author: currentUser.fullName,
      role: currentUser.role,
      courseCode,
      title,
      body,
      pinned,
      postedAt: 'Just now',
      replies: [],
    };
    setAnnouncements((prev) => [item, ...prev]);
    logActivity(currentUser.fullName, `Posted announcement: ${title}`, 'course');
    notify('Announcement published.');
  };

  const handleAddReply = (announcementId: string, text: string) => {
    if (!currentUser) return;
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === announcementId
          ? {
              ...a,
              replies: [
                ...a.replies,
                { id: `rep-${Date.now()}`, author: currentUser.fullName, text, at: 'Just now' },
              ],
            }
          : a
      )
    );
    notify('Reply posted.');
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
  const userInitials = currentUser.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2);

  // Clean, cohesive 4–5 item navigation
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'courses', label: 'Courses & Labs', icon: <BookOpen size={16} />, count: SEED_COURSES.length },
    {
      id: 'evaluation',
      label: currentUser.role === 'Professor' ? 'Grading & Analytics' : 'Grades & Analytics',
      icon: <BarChart3 size={16} />,
      count: currentUser.role === 'Professor' ? pendingCount : undefined,
    },
    { id: 'calendar', label: 'Schedule', icon: <Calendar size={16} /> },
    ...(currentUser.role === 'Administrator'
      ? [{ id: 'admin', label: 'Administration', icon: <Shield size={16} />, count: users.length }]
      : []),
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label ?? 'Overview';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-mark">
            <GraduationCap size={18} />
          </div>
          <div>
            <h2>EduPulse</h2>
            <span>Academic Portal</span>
          </div>
        </div>

        <div className="nav-section-label">Navigation</div>
        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && <span className="nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar-circle">{userInitials}</div>
            <div>
              <div className="user-pill-name">{currentUser.fullName}</div>
              <div className="user-pill-meta">
                {currentUser.role} • {currentUser.studyGroup}
              </div>
            </div>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={() => setCurrentUser(null)}
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>EduPulse</span>
            <ChevronRight size={14} />
            <strong>{activeNavLabel}</strong>
          </div>

          <div className="topbar-actions">
            <div className="role-segmented">
              {(['Student', 'Professor', 'Administrator'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  className={`role-seg-btn ${currentUser.role === role ? 'active' : ''}`}
                  onClick={() => switchDemoRole(role)}
                >
                  {role}
                </button>
              ))}
            </div>

            <button
              className="icon-btn"
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <div className="notif-wrap">
              <button
                className="icon-btn"
                title="Notifications"
                onClick={() => setShowNotifs((v) => !v)}
              >
                <Bell size={15} />
                {unreadCount > 0 && <span className="notif-badge-dot">{unreadCount}</span>}
              </button>
              {showNotifs && (
                <div className="notif-dropdown fade-in">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong>Notifications</strong>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setUnreadCount(0);
                        setShowNotifs(false);
                      }}
                    >
                      Mark read
                    </button>
                  </div>
                  {activity.slice(0, 4).map((a) => (
                    <div
                      key={a.id}
                      style={{
                        fontSize: 12,
                        padding: '7px 0',
                        borderBottom: '1px solid var(--border-subtle)',
                      }}
                    >
                      <strong>{a.actor}</strong>: {a.action}
                      <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>{a.timestamp}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button className="icon-btn" title="Reset Data" onClick={handleResetDemo}>
              <RotateCcw size={14} />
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
              onOpenAssignment={(asg) => {
                setFocusedAssignmentId(asg.id);
                setCourseSubTab('submissions');
                setActiveTab('courses');
              }}
            />
          )}

          {activeTab === 'courses' && (
            <div className="fade-in">
              <div className="page-header">
                <div>
                  <h1>Courses &amp; Laboratory Workspace</h1>
                  <p>Manage lab modules, submit archives, track attendance, and discuss coursework.</p>
                </div>
              </div>

              <div className="sub-tabs">
                <button
                  className={`sub-tab ${courseSubTab === 'labs' ? 'active' : ''}`}
                  onClick={() => setCourseSubTab('labs')}
                >
                  <BookOpen size={14} />
                  <span>Lab Modules &amp; Guides</span>
                </button>
                {currentUser.role === 'Student' && (
                  <button
                    className={`sub-tab ${courseSubTab === 'submissions' ? 'active' : ''}`}
                    onClick={() => setCourseSubTab('submissions')}
                  >
                    <Upload size={14} />
                    <span>Submit Assignment</span>
                  </button>
                )}
                <button
                  className={`sub-tab ${courseSubTab === 'attendance' ? 'active' : ''}`}
                  onClick={() => setCourseSubTab('attendance')}
                >
                  <CheckSquare size={14} />
                  <span>Attendance &amp; Recovery</span>
                </button>
                <button
                  className={`sub-tab ${courseSubTab === 'announcements' ? 'active' : ''}`}
                  onClick={() => setCourseSubTab('announcements')}
                >
                  <Megaphone size={14} />
                  <span>Announcements &amp; Q&amp;A ({announcements.length})</span>
                </button>
              </div>

              {courseSubTab === 'labs' && (
                <CoursesLabsView
                  currentUser={currentUser}
                  courses={SEED_COURSES}
                  labs={SEED_LABS}
                  assignments={assignments}
                  submissions={submissions}
                  onOpenSubmit={(asg) => {
                    setFocusedAssignmentId(asg.id);
                    setCourseSubTab('submissions');
                  }}
                  onCreateAssignment={handleCreateAssignment}
                  onNotify={notify}
                />
              )}

              {courseSubTab === 'submissions' && (
                <SubmissionModal
                  currentUser={currentUser}
                  assignments={assignments}
                  submissions={submissions}
                  initialAssignmentId={focusedAssignmentId}
                  onSubmitSolution={handleSubmitSolution}
                />
              )}

              {courseSubTab === 'attendance' && (
                <AttendanceView
                  currentUser={currentUser}
                  attendance={attendance}
                  onToggleStatus={handleToggleAttendance}
                />
              )}

              {courseSubTab === 'announcements' && (
                <AnnouncementsView
                  currentUser={currentUser}
                  announcements={announcements}
                  onPostAnnouncement={handlePostAnnouncement}
                  onAddReply={handleAddReply}
                />
              )}
            </div>
          )}

          {activeTab === 'evaluation' && (
            <div className="fade-in">
              <div className="page-header">
                <div>
                  <h1>{currentUser.role === 'Professor' ? 'Grading & Performance Analytics' : 'Grades, CI Checks & Analytics'}</h1>
                  <p>Evaluate student submissions, run automated smoke tests, and inspect semester metrics.</p>
                </div>
              </div>

              <div className="sub-tabs">
                {currentUser.role === 'Professor' && (
                  <button
                    className={`sub-tab ${evalSubTab === 'gradebook' ? 'active' : ''}`}
                    onClick={() => setEvalSubTab('gradebook')}
                  >
                    <ClipboardCheck size={14} />
                    <span>Grading Queue ({pendingCount})</span>
                  </button>
                )}
                <button
                  className={`sub-tab ${evalSubTab === 'analytics' || (currentUser.role !== 'Professor' && evalSubTab === 'gradebook') ? 'active' : ''}`}
                  onClick={() => setEvalSubTab('analytics')}
                >
                  <BarChart3 size={14} />
                  <span>Analytics &amp; Charts</span>
                </button>
                <button
                  className={`sub-tab ${evalSubTab === 'ci' ? 'active' : ''}`}
                  onClick={() => setEvalSubTab('ci')}
                >
                  <Cpu size={14} />
                  <span>Automated CI &amp; Plagiarism</span>
                </button>
              </div>

              {evalSubTab === 'gradebook' && currentUser.role === 'Professor' && (
                <GradingPanel
                  assignments={assignments}
                  submissions={submissions}
                  professorName={currentUser.fullName}
                  onSaveGrade={handleSaveGrade}
                  onNotify={notify}
                />
              )}

              {(evalSubTab === 'analytics' || (currentUser.role !== 'Professor' && evalSubTab === 'gradebook')) && (
                <AnalyticsView
                  courses={SEED_COURSES}
                  submissions={submissions}
                  attendance={attendance}
                />
              )}

              {evalSubTab === 'ci' && (
                <CodeAnalyzerView
                  submissions={submissions}
                  apiBaseUrl={API_BASE_URL}
                  onNotify={notify}
                />
              )}
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="fade-in">
              <div className="page-header">
                <div>
                  <h1>Academic Schedule</h1>
                  <p>Laboratory deadlines, absence recovery sessions, and project milestones.</p>
                </div>
              </div>
              <CalendarView assignments={assignments} courses={SEED_COURSES} />
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="fade-in">
              <div className="page-header">
                <div>
                  <h1>Faculty Administration</h1>
                  <p>Manage institutional accounts, study groups, and course teaching assignments.</p>
                </div>
              </div>
              <AdminPanel
                users={users}
                courses={SEED_COURSES}
                onAddUser={handleAddUser}
                onToggleActive={handleToggleUserActive}
              />
            </div>
          )}
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
