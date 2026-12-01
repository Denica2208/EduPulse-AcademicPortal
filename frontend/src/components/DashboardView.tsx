import {
  Activity,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  ActivityEvent,
  Assignment,
  AttendanceEntry,
  Course,
  Submission,
  UserAccount,
} from '../types/portal';

interface DashboardViewProps {
  currentUser: UserAccount;
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  attendance: AttendanceEntry[];
  activity: ActivityEvent[];
  onNavigate: (tab: string) => void;
}

export function DashboardView({
  currentUser,
  courses,
  assignments,
  submissions,
  attendance,
  activity,
  onNavigate,
}: DashboardViewProps) {
  const isStudent = currentUser.role === 'Student';
  const mySubmissions = submissions.filter((s) => s.studentId === currentUser.id);
  const gradedSubs = (isStudent ? mySubmissions : submissions).filter((s) => s.grade);
  const avgGrade =
    gradedSubs.length > 0
      ? (gradedSubs.reduce((acc, s) => acc + (s.grade?.score ?? 0), 0) / gradedSubs.length).toFixed(2)
      : '—';

  const pendingReviews = submissions.filter((s) => s.status !== 'Graded').length;

  const myAtt = attendance.find((a) => a.studentId === currentUser.id);
  const myAttPct = myAtt
    ? Math.round(
        (Object.values(myAtt.labs).filter((v) => v === 'Present' || v === 'Recovered').length /
          Object.values(myAtt.labs).length) *
          100
      )
    : 100;

  const firstName = currentUser.fullName.split(' ')[0];

  return (
    <div className="fade-in">
      {/* Hero Banner */}
      <div className="hero-banner">
        <div>
          <div className="hero-kicker">
            <Sparkles size={13} />
            <span>Academic Year 2026–2027 • Semester I • {currentUser.studyGroup}</span>
          </div>
          <h2 className="hero-title">Welcome back, {firstName}</h2>
          <p className="hero-sub">
            {isStudent
              ? `You have ${assignments.length} active laboratory assignments across ${courses.length} courses. Your current lab attendance is ${myAttPct}%.`
              : `There are ${pendingReviews} student submissions awaiting review across ${courses.length} courses.`}
          </p>
        </div>
        <div className="hero-actions">
          {isStudent ? (
            <button className="btn btn-glass" onClick={() => onNavigate('submissions')}>
              <Upload size={15} />
              <span>Upload Lab Solution</span>
            </button>
          ) : (
            <button
              className="btn btn-glass"
              onClick={() => onNavigate(currentUser.role === 'Professor' ? 'grading' : 'admin')}
            >
              <ClipboardCheck size={15} />
              <span>{currentUser.role === 'Professor' ? 'Open Grading Queue' : 'Manage Users'}</span>
            </button>
          )}
          <button className="btn btn-glass" onClick={() => onNavigate('analytics')}>
            <Activity size={15} />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Courses</span>
            <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <BookOpen size={18} />
            </div>
          </div>
          <div className="kpi-value">{courses.length}</div>
          <div className="kpi-sub">CEN-401, CEN-404, CEN-407</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{isStudent ? 'Average Grade' : 'Class Average'}</span>
            <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <Award size={18} />
            </div>
          </div>
          <div className="kpi-value">{avgGrade}</div>
          <div className="kpi-sub">Across {gradedSubs.length} evaluated labs</div>
        </div>

        {isStudent ? (
          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Lab Attendance</span>
              <div
                className="kpi-icon"
                style={{
                  background: myAttPct >= 75 ? 'var(--success-soft)' : 'var(--danger-soft)',
                  color: myAttPct >= 75 ? 'var(--success)' : 'var(--danger)',
                }}
              >
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div className="kpi-value">{myAttPct}%</div>
            <div className="kpi-sub">
              {myAttPct >= 75 ? 'Exam eligible (≥ 75%)' : 'Recovery session required'}
            </div>
          </div>
        ) : (
          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Pending Reviews</span>
              <div className="kpi-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
                <Clock size={18} />
              </div>
            </div>
            <div className="kpi-value">{pendingReviews}</div>
            <div className="kpi-sub">Archives waiting for score</div>
          </div>
        )}

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Assignments</span>
            <div className="kpi-icon" style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}>
              <CalendarClock size={18} />
            </div>
          </div>
          <div className="kpi-value">{assignments.length}</div>
          <div className="kpi-sub">{submissions.length} total submissions logged</div>
        </div>
      </div>

      {/* Main Split: Deadlines Cards + Activity Feed */}
      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <CalendarClock size={17} color="var(--primary)" />
              <span>Upcoming Lab Deadlines</span>
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('courses')}>
              Explore Courses
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {assignments.map((asg) => {
              const course = courses.find((c) => c.id === asg.courseId);
              const sub = isStudent
                ? mySubmissions.find((s) => s.assignmentId === asg.id)
                : undefined;
              const totalForAsg = submissions.filter((s) => s.assignmentId === asg.id).length;

              return (
                <div key={asg.id} className="item-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                      <span className="badge badge-blue">{course?.code}</span>
                      <strong style={{ fontSize: 14 }}>{asg.title}</strong>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      Due {new Date(asg.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • Max {asg.maxScore} pts
                    </div>
                  </div>
                  <div>
                    {isStudent ? (
                      sub?.status === 'Graded' ? (
                        <span className="badge badge-green">
                          <CheckCircle2 size={12} /> Graded {sub.grade?.score}/10
                        </span>
                      ) : sub ? (
                        <span className="badge badge-amber">
                          <Clock size={12} /> Submitted
                        </span>
                      ) : (
                        <button className="btn btn-primary btn-sm" onClick={() => onNavigate('submissions')}>
                          Submit
                        </button>
                      )
                    ) : (
                      <span className="badge badge-purple">{totalForAsg} hand-ins</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Activity size={17} color="var(--purple)" />
              <span>Recent Portal Activity</span>
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activity.slice(0, 6).map((item) => {
              const initials = item.actor
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2);
              return (
                <div key={item.id} style={{ display: 'flex', gap: 11, alignItems: 'flex-start' }}>
                  <div className="avatar-circle" style={{ width: 30, height: 30, fontSize: 11 }}>
                    {initials}
                  </div>
                  <div style={{ fontSize: 13 }}>
                    <div>
                      <strong>{item.actor}</strong>{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>{item.action}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                      {item.timestamp}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
