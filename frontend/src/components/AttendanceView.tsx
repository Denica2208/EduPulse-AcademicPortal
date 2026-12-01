import { AttendanceEntry, AttendanceStatus, UserAccount } from '../types/portal';

interface AttendanceViewProps {
  currentUser: UserAccount;
  attendance: AttendanceEntry[];
  onToggleStatus: (studentId: string, labNum: number) => void;
}

const LAB_NUMBERS = [1, 2, 3, 4, 5, 6, 7];

function computePct(labs: Record<number, AttendanceStatus>) {
  const vals = Object.values(labs);
  const credited = vals.filter((v) => v === 'Present' || v === 'Recovered').length;
  return Math.round((credited / vals.length) * 100);
}

export function AttendanceView({
  currentUser,
  attendance,
  onToggleStatus,
}: AttendanceViewProps) {
  const canEdit = currentUser.role === 'Professor' || currentUser.role === 'Administrator';
  const rows =
    currentUser.role === 'Student'
      ? attendance.filter((a) => a.studentId === currentUser.id)
      : attendance;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Laboratory Attendance &amp; Absence Recovery</h3>
          <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
            Minimum 75% credited sessions (Present + Recovered) required for final exam eligibility.
            {canEdit && ' Click any cell to cycle Present → Absent → Recovered.'}
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Group</th>
              {LAB_NUMBERS.map((n) => (
                <th key={n} style={{ textAlign: 'center' }}>
                  Lab {n}
                </th>
              ))}
              <th>Rate &amp; Eligibility</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry) => {
              const pct = computePct(entry.labs);
              const eligible = pct >= 75;
              return (
                <tr key={entry.studentId}>
                  <td>
                    <strong>{entry.studentName}</strong>
                  </td>
                  <td>{entry.studyGroup}</td>
                  {LAB_NUMBERS.map((n) => {
                    const st = entry.labs[n] ?? 'Absent';
                    return (
                      <td key={n} style={{ textAlign: 'center' }}>
                        {canEdit ? (
                          <button
                            className={`att-btn att-${st}`}
                            onClick={() => onToggleStatus(entry.studentId, n)}
                            title="Click to cycle status"
                          >
                            {st}
                          </button>
                        ) : (
                          <span className={`att-btn att-${st}`} style={{ display: 'inline-block' }}>
                            {st}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td style={{ minWidth: 160 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <strong>{pct}%</strong>
                      <span className={`badge ${eligible ? 'badge-green' : 'badge-red'}`}>
                        {eligible ? 'Exam Eligible' : 'Recovery Needed'}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${pct}%`,
                          background: eligible ? '#16a34a' : '#dc2626',
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
