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

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Active Courses</div>
          <div className="kpi-value">{courses.length}</div>
          <div className="kpi-sub">Academic Year 2026–2027 • Sem I</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">{isStudent ? 'My Average Grade' : 'Class Average Grade'}</div>
          <div className="kpi-value">{avgGrade}</div>
          <div className="kpi-sub">Based on {gradedSubs.length} graded labs</div>
        </div>

        {isStudent ? (
          <div className="kpi-card">
            <div className="kpi-label">Lab Attendance Rate</div>
            <div className="kpi-value" style={{ color: myAttPct >= 75 ? '#16a34a' : '#dc2626' }}>
              {myAttPct}%
            </div>
            <div className="kpi-sub">
              {myAttPct >= 75 ? 'Eligible for final exam (≥ 75%)' : 'Recovery session required'}
            </div>
          </div>
        ) : (
          <div className="kpi-card">
            <div className="kpi-label">Pending Evaluations</div>
            <div className="kpi-value" style={{ color: pendingReviews > 0 ? '#d97706' : '#16a34a' }}>
              {pendingReviews}
            </div>
            <div className="kpi-sub">Student archives awaiting grade</div>
          </div>
        )}

        <div className="kpi-card">
          <div className="kpi-label">Active Assignments</div>
          <div className="kpi-value">{assignments.length}</div>
          <div className="kpi-sub">{submissions.length} total submissions logged</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Lab Deadlines</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('courses')}>
              View All Courses
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Course</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((asg) => {
                  const course = courses.find((c) => c.id === asg.courseId);
                  const sub = isStudent
                    ? mySubmissions.find((s) => s.assignmentId === asg.id)
                    : undefined;
                  const totalForAsg = submissions.filter((s) => s.assignmentId === asg.id).length;
                  return (
                    <tr key={asg.id}>
                      <td>
                        <strong>{asg.title}</strong>
                      </td>
                      <td>
                        <span className="badge badge-blue">{course?.code}</span>
                      </td>
                      <td>{new Date(asg.deadline).toLocaleDateString()}</td>
                      <td>
                        {isStudent ? (
                          sub?.status === 'Graded' ? (
                            <span className="badge badge-green">Graded ({sub.grade?.score}/10)</span>
                          ) : sub ? (
                            <span className="badge badge-amber">Submitted</span>
                          ) : (
                            <span className="badge badge-gray">Not Submitted</span>
                          )
                        ) : (
                          <span className="badge badge-purple">{totalForAsg} hand-ins</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Portal Activity</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activity.slice(0, 6).map((item) => (
              <div
                key={item.id}
                style={{
                  borderLeft: '3px solid #2563eb',
                  paddingLeft: 10,
                  fontSize: 13,
                }}
              >
                <div style={{ fontWeight: 600 }}>{item.actor}</div>
                <div style={{ color: '#334155' }}>{item.action}</div>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>{item.timestamp}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
