import { useMemo, useState } from 'react';
import { Assignment, GradeDetail, Submission } from '../types/portal';

interface GradingPanelProps {
  assignments: Assignment[];
  submissions: Submission[];
  professorName: string;
  onSaveGrade: (submissionId: string, grade: GradeDetail) => void;
  onNotify: (msg: string) => void;
}

export function GradingPanel({
  assignments,
  submissions,
  professorName,
  onSaveGrade,
  onNotify,
}: GradingPanelProps) {
  const [assignmentFilter, setAssignmentFilter] = useState<string>('ALL');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      if (assignmentFilter !== 'ALL' && s.assignmentId !== assignmentFilter) return false;
      if (groupFilter !== 'ALL' && s.studyGroup !== groupFilter) return false;
      if (statusFilter === 'PENDING' && s.status === 'Graded') return false;
      if (statusFilter === 'GRADED' && s.status !== 'Graded') return false;
      if (statusFilter === 'LATE' && !s.isLate) return false;
      if (search.trim() && !s.studentName.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [submissions, assignmentFilter, groupFilter, statusFilter, search]);

  const [selectedId, setSelectedId] = useState<string>(submissions[0]?.id ?? '');
  const selected = filtered.find((s) => s.id === selectedId) ?? filtered[0];

  const [codeQuality, setCodeQuality] = useState<number>(selected?.grade?.codeQuality ?? 9.5);
  const [functionality, setFunctionality] = useState<number>(selected?.grade?.functionality ?? 9.5);
  const [documentation, setDocumentation] = useState<number>(selected?.grade?.documentation ?? 9.0);
  const [feedback, setFeedback] = useState<string>(
    selected?.grade?.feedback ?? 'Clean architecture and good adherence to lab specifications.'
  );

  const selectSubmission = (sub: Submission) => {
    setSelectedId(sub.id);
    setCodeQuality(sub.grade?.codeQuality ?? 9.0);
    setFunctionality(sub.grade?.functionality ?? 9.0);
    setDocumentation(sub.grade?.documentation ?? 9.0);
    setFeedback(sub.grade?.feedback ?? '');
  };

  const computedScore = useMemo(() => {
    const raw = codeQuality * 0.3 + functionality * 0.5 + documentation * 0.2;
    const adjusted = selected?.isLate ? Math.max(1, raw - 1.0) : raw;
    return Number(Math.min(10, Math.max(1, adjusted)).toFixed(2));
  }, [codeQuality, functionality, documentation, selected?.isLate]);

  const handleSave = () => {
    if (!selected) return;
    onSaveGrade(selected.id, {
      score: computedScore,
      codeQuality,
      functionality,
      documentation,
      feedback: feedback.trim() || 'Evaluated and approved.',
      gradedAt: new Date().toLocaleString(),
      gradedBy: professorName,
    });
  };

  const handleExportCsv = () => {
    const header = 'StudentName,StudyGroup,Assignment,SubmittedAt,Status,IsLate,Score,Feedback';
    const rows = filtered.map((s) => {
      const asg = assignments.find((a) => a.id === s.assignmentId)?.title ?? s.assignmentId;
      const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      return [
        esc(s.studentName),
        esc(s.studyGroup),
        esc(asg),
        esc(s.submittedAt),
        s.status,
        s.isLate ? 'Yes' : 'No',
        s.grade ? s.grade.score.toFixed(2) : 'Pending',
        esc(s.grade?.feedback ?? ''),
      ].join(',');
    });

    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EduPulse_Gradebook_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${filtered.length} gradebook rows to CSV.`);
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Professor Grading &amp; Evaluation Workspace</h3>
          <button className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
            Export Grades CSV
          </button>
        </div>

        <div className="filter-bar">
          <input
            className="input"
            placeholder="Search student name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            value={assignmentFilter}
            onChange={(e) => setAssignmentFilter(e.target.value)}
          >
            <option value="ALL">All Assignments</option>
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
          <select className="select" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
            <option value="ALL">All Study Groups</option>
            <option value="CEN 4.S2 B">CEN 4.S2 B</option>
            <option value="CEN 4.S1 A">CEN 4.S1 A</option>
          </select>
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="GRADED">Graded</option>
            <option value="LATE">Late Only</option>
          </select>
        </div>

        <div className="two-col">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Group</th>
                  <th>Archive</th>
                  <th>Status</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => (
                  <tr
                    key={sub.id}
                    className={`clickable ${sub.id === selected?.id ? 'selected' : ''}`}
                    onClick={() => selectSubmission(sub)}
                  >
                    <td>
                      <strong>{sub.studentName}</strong>
                      <div style={{ fontSize: 11.5, color: '#64748b' }}>{sub.submittedAt}</div>
                    </td>
                    <td>{sub.studyGroup}</td>
                    <td>
                      <span style={{ color: '#2563eb', fontSize: 12.5 }}>{sub.fileName}</span>
                    </td>
                    <td>
                      {sub.isLate && (
                        <span className="badge badge-red" style={{ marginRight: 4 }}>
                          Late
                        </span>
                      )}
                      <span className={`badge ${sub.status === 'Graded' ? 'badge-green' : 'badge-amber'}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td>
                      <strong>{sub.grade ? `${sub.grade.score} / 10` : 'Pending'}</strong>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                      No submissions match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: 16,
            }}
          >
            {selected ? (
              <>
                <h4 style={{ margin: '0 0 4px' }}>Evaluate: {selected.studentName}</h4>
                <div style={{ fontSize: 12.5, color: '#64748b', marginBottom: 12 }}>
                  {selected.studyGroup} • {selected.fileName}
                  {selected.isLate && ' • (-1.0 late penalty applied)'}
                </div>

                <div className="rubric-grid">
                  <div className="rubric-box">
                    <label className="form-label" style={{ fontSize: 11.5 }}>
                      Code Quality (30%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={0.5}
                      className="input"
                      value={codeQuality}
                      onChange={(e) => setCodeQuality(Number(e.target.value))}
                    />
                  </div>
                  <div className="rubric-box">
                    <label className="form-label" style={{ fontSize: 11.5 }}>
                      Functionality (50%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={0.5}
                      className="input"
                      value={functionality}
                      onChange={(e) => setFunctionality(Number(e.target.value))}
                    />
                  </div>
                  <div className="rubric-box">
                    <label className="form-label" style={{ fontSize: 11.5 }}>
                      Docs &amp; Tests (20%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={0.5}
                      className="input"
                      value={documentation}
                      onChange={(e) => setDocumentation(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    background: '#eff6ff',
                    borderRadius: 8,
                    marginBottom: 12,
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: 13.5 }}>Weighted Final Score</span>
                  <strong style={{ fontSize: 20, color: '#1d4ed8' }}>{computedScore} / 10</strong>
                </div>

                <div className="form-group">
                  <label className="form-label">Evaluation Feedback</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Add constructive comments on architecture, tests, and code quality..."
                  />
                </div>

                <button className="btn btn-success" style={{ width: '100%' }} onClick={handleSave}>
                  Save Grade &amp; Notify Student
                </button>
              </>
            ) : (
              <p style={{ color: '#64748b', fontSize: 13.5 }}>Select a submission to evaluate.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
