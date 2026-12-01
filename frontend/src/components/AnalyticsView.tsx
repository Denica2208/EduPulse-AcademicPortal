import { AttendanceEntry, Course, Submission } from '../types/portal';

interface AnalyticsViewProps {
  courses: Course[];
  submissions: Submission[];
  attendance: AttendanceEntry[];
}

export function AnalyticsView({ courses, submissions, attendance }: AnalyticsViewProps) {
  const graded = submissions.filter((s) => s.grade);
  const buckets = [
    { label: '9.5–10', count: graded.filter((s) => (s.grade?.score ?? 0) >= 9.5).length, color: '#16a34a' },
    { label: '8.5–9.4', count: graded.filter((s) => (s.grade?.score ?? 0) >= 8.5 && (s.grade?.score ?? 0) < 9.5).length, color: '#2563eb' },
    { label: '7.0–8.4', count: graded.filter((s) => (s.grade?.score ?? 0) >= 7.0 && (s.grade?.score ?? 0) < 8.5).length, color: '#7c3aed' },
    { label: '< 7.0', count: graded.filter((s) => (s.grade?.score ?? 0) < 7.0).length, color: '#d97706' },
  ];
  const maxBucket = Math.max(1, ...buckets.map((b) => b.count));

  const onTimeCount = submissions.filter((s) => !s.isLate).length;
  const lateCount = submissions.filter((s) => s.isLate).length;
  const totalSubs = Math.max(1, submissions.length);
  const onTimePct = Math.round((onTimeCount / totalSubs) * 100);
  const circumference = 2 * Math.PI * 52;
  const onTimeStroke = (onTimePct / 100) * circumference;

  const labTrend = [
    { lab: 'Lab 1', avg: 8.4 },
    { lab: 'Lab 2', avg: 8.8 },
    { lab: 'Lab 3', avg: 9.1 },
    { lab: 'Lab 4', avg: 8.9 },
    { lab: 'Lab 5', avg: 9.3 },
    { lab: 'Lab 6', avg: 9.5 },
    { lab: 'Lab 7', avg: 9.6 },
  ];

  const groupStats = ['CEN 4.S1 A', 'CEN 4.S2 B'].map((grp) => {
    const grpSubs = submissions.filter((s) => s.studyGroup === grp);
    const grpGraded = grpSubs.filter((s) => s.grade);
    const avg = grpGraded.length
      ? (grpGraded.reduce((a, b) => a + (b.grade?.score ?? 0), 0) / grpGraded.length).toFixed(2)
      : '—';
    const grpAtt = attendance.filter((a) => a.studyGroup === grp);
    const attRate = grpAtt.length
      ? Math.round(
          grpAtt.reduce((sum, entry) => {
            const vals = Object.values(entry.labs);
            const cred = vals.filter((v) => v === 'Present' || v === 'Recovered').length;
            return sum + (cred / vals.length) * 100;
          }, 0) / grpAtt.length
        )
      : 0;
    return { grp, submissions: grpSubs.length, avg, attRate };
  });

  const linePoints = labTrend
    .map((pt, idx) => {
      const x = 35 + idx * 54;
      const y = 140 - ((pt.avg - 7.5) / 2.5) * 105;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div>
      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Grade Distribution (Evaluated Submissions)</h3>
            <span className="badge badge-blue">{graded.length} graded</span>
          </div>
          <svg viewBox="0 0 420 180" style={{ width: '100%', height: 190 }}>
            {buckets.map((b, i) => {
              const barH = Math.max(12, (b.count / maxBucket) * 115);
              const x = 32 + i * 96;
              const y = 140 - barH;
              return (
                <g key={b.label}>
                  <rect x={x} y={y} width={56} height={barH} rx={6} fill={b.color} opacity={0.9} />
                  <text x={x + 28} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                    {b.count}
                  </text>
                  <text x={x + 28} y={162} textAnchor="middle" fontSize="11.5" fill="#64748b">
                    {b.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Submission Timeliness</h3>
            <span className="badge badge-green">{onTimePct}% On Time</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 16 }}>
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="52" fill="none" stroke="#fee2e2" strokeWidth="16" />
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#16a34a"
                strokeWidth="16"
                strokeDasharray={`${onTimeStroke} ${circumference}`}
                transform="rotate(-90 70 70)"
                strokeLinecap="round"
              />
              <text x="70" y="75" textAnchor="middle" fontSize="20" fontWeight="800" fill="currentColor">
                {onTimePct}%
              </text>
            </svg>
            <div style={{ fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <span className="badge badge-green">On Time</span> <strong>{onTimeCount}</strong> submissions
              </div>
              <div>
                <span className="badge badge-red">Late</span> <strong>{lateCount}</strong> submissions
              </div>
              <div>
                <span className="badge badge-purple">Courses</span> <strong>{courses.length}</strong> active
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Semester Lab Performance Trend (Labs 1–7)</h3>
          </div>
          <svg viewBox="0 0 420 170" style={{ width: '100%', height: 185 }}>
            {[8, 9, 10].map((val) => {
              const y = 140 - ((val - 7.5) / 2.5) * 105;
              return (
                <g key={val}>
                  <line x1="28" y1={y} x2="395" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                  <text x="8" y={y + 4} fontSize="10.5" fill="#64748b">
                    {val}.0
                  </text>
                </g>
              );
            })}
            <polyline fill="none" stroke="#2563eb" strokeWidth="3" points={linePoints} />
            {labTrend.map((pt, idx) => {
              const x = 35 + idx * 54;
              const y = 140 - ((pt.avg - 7.5) / 2.5) * 105;
              return (
                <g key={pt.lab}>
                  <circle cx={x} cy={y} r="5" fill="#2563eb" />
                  <text x={x} y={y - 10} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">
                    {pt.avg}
                  </text>
                  <text x={x} y={160} textAnchor="middle" fontSize="10.5" fill="#64748b">
                    {pt.lab}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Study Group Comparison</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Study Group</th>
                  <th>Hand-ins</th>
                  <th>Avg Grade</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {groupStats.map((g) => (
                  <tr key={g.grp}>
                    <td>
                      <strong>{g.grp}</strong>
                    </td>
                    <td>{g.submissions}</td>
                    <td>
                      <span className="badge badge-blue">{g.avg}</span>
                    </td>
                    <td>
                      <span className={`badge ${g.attRate >= 75 ? 'badge-green' : 'badge-amber'}`}>
                        {g.attRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
