import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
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
  onOpenAssignment: (assignment: Assignment) => void;
}

export function DashboardView({
  currentUser,
  courses,
  assignments,
  submissions,
  attendance,
  activity,
  onNavigate,
  onOpenAssignment,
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

  return (
    <div className="fade-in">
      {/* Clean Executive Page Header */}
      <div className="page-header">
        <div>
          <h1>Overview</h1>
          <p>
            Academic Year 2026–2027 • Semester I • {currentUser.fullName} ({currentUser.studyGroup})
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => onNavigate('evaluation')}>
            {isStudent ? 'View Analytics' : 'Open Gradebook'}
          </button>
          <button className="btn btn-primary" onClick={() => onNavigate('courses')}>
            <span>Open Course Workspace</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Symmetrical 4-card (or 2x2) KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-indigo">
          <div className="kpi-top">
            <span className="kpi-label">Active Courses</span>
            <div className="kpi-icon" style={{ background: 'linear-gradient(135deg, #4f46e5, #06b6d4)', color: '#fff' }}>
              <BookOpen size={15} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#4f46e5' }}>{courses.length}</div>
          <div className="kpi-sub">CEN-401, CEN-404, CEN-407</div>
        </div>

        <div className="kpi-card kpi-emerald">
          <div className="kpi-top">
            <span className="kpi-label">{isStudent ? 'Average Grade' : 'Class Average'}</span>
            <div className="kpi-icon" style={{ background: 'linear-gradient(135deg, #10b981, #14b8a6)', color: '#fff' }}>
              <Award size={15} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#059669' }}>{avgGrade}</div>
          <div className="kpi-sub">{gradedSubs.length} evaluated labs</div>
        </div>

        {isStudent ? (
          <div className="kpi-card kpi-violet">
            <div className="kpi-top">
              <span className="kpi-label">Lab Attendance</span>
              <div
                className="kpi-icon"
                style={{
                  background: myAttPct >= 75 ? 'linear-gradient(135deg, #8b5cf6, #ec4899)' : 'linear-gradient(135deg, #ef4444, #f97316)',
                  color: '#fff',
                }}
              >
                <CheckCircle2 size={15} />
              </div>
            </div>
            <div className="kpi-value" style={{ color: '#7c3aed' }}>{myAttPct}%</div>
            <div className="kpi-sub">{myAttPct >= 75 ? 'Exam eligible (≥ 75%)' : 'Recovery required'}</div>
          </div>
        ) : (
          <div className="kpi-card kpi-violet">
            <div className="kpi-top">
              <span className="kpi-label">Pending Reviews</span>
              <div className="kpi-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', color: '#fff' }}>
                <Clock size={15} />
              </div>
            </div>
            <div className="kpi-value" style={{ color: '#7c3aed' }}>{pendingReviews}</div>
            <div className="kpi-sub">Awaiting professor grade</div>
          </div>
        )}

        <div className="kpi-card kpi-amber">
          <div className="kpi-top">
            <span className="kpi-label">Lab Assignments</span>
            <div className="kpi-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', color: '#fff' }}>
              <CalendarClock size={15} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{assignments.length}</div>
          <div className="kpi-sub">{submissions.length} submissions total</div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <CalendarClock size={15} color="var(--primary)" />
              <span>Upcoming Lab Deadlines</span>
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('calendar')}>
              Calendar
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {assignments.map((asg) => {
              const course = courses.find((c) => c.id === asg.courseId);
              const sub = isStudent
                ? mySubmissions.find((s) => s.assignmentId === asg.id)
                : undefined;
              const totalForAsg = submissions.filter((s) => s.assignmentId === asg.id).length;

              const badgeClass =
                course?.code === 'CEN-404'
                  ? 'badge-green'
                  : course?.code === 'CEN-407'
                  ? 'badge-amber'
                  : 'badge-blue';

              return (
                <div key={asg.id} className="item-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 2 }}>
                      <span className={`badge ${badgeClass}`}>{course?.code}</span>
                      <strong style={{ fontSize: 13.5 }}>{asg.title}</strong>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      Due {new Date(asg.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • Max {asg.maxScore} pts
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isStudent ? (
                      sub?.status === 'Graded' ? (
                        <span className="badge badge-green">
                          <CheckCircle2 size={11} /> {sub.grade?.score}/10
                        </span>
                      ) : sub ? (
                        <span className="badge badge-amber">
                          <Clock size={11} /> Submitted
                        </span>
                      ) : (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => onOpenAssignment(asg)}
                        >
                          Submit
                        </button>
                      )
                    ) : (
                      <span className="badge badge-gray">{totalForAsg} hand-ins</span>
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
              <Activity size={15} color="var(--muted)" />
              <span>Recent Activity</span>
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activity.slice(0, 5).map((item, idx) => {
              const avatarGradients = [
                'linear-gradient(135deg, #4f46e5, #06b6d4)',
                'linear-gradient(135deg, #ec4899, #f97316)',
                'linear-gradient(135deg, #10b981, #14b8a6)',
                'linear-gradient(135deg, #8b5cf6, #ec4899)',
                'linear-gradient(135deg, #f59e0b, #ef4444)',
              ];
              const initials = item.actor
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2);
              return (
                <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div
                    className="avatar-circle"
                    style={{
                      width: 28,
                      height: 28,
                      fontSize: 10.5,
                      background: avatarGradients[idx % avatarGradients.length],
                    }}
                  >
                    {initials}
                  </div>
                  <div style={{ fontSize: 12.5 }}>
                    <div>
                      <strong>{item.actor}</strong>{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>{item.action}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>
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
