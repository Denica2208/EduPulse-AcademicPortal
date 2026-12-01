import { useState } from 'react';
import { Assignment, Submission, UserAccount } from '../types/portal';

interface SubmissionModalProps {
  currentUser: UserAccount;
  assignments: Assignment[];
  submissions: Submission[];
  initialAssignmentId?: string;
  onSubmitSolution: (assignmentId: string, fileName: string, fileSizeKb: number) => void;
}

export function SubmissionModal({
  currentUser,
  assignments,
  submissions,
  initialAssignmentId,
  onSubmitSolution,
}: SubmissionModalProps) {
  const [selectedAsgId, setSelectedAsgId] = useState<string>(
    initialAssignmentId || assignments[0]?.id || ''
  );
  const [pickedFile, setPickedFile] = useState<{ name: string; sizeKb: number } | null>(null);
  const [error, setError] = useState<string>('');
  const [dragging, setDragging] = useState(false);

  const assignment = assignments.find((a) => a.id === selectedAsgId) ?? assignments[0];
  const existing = submissions.find(
    (s) => s.assignmentId === assignment?.id && s.studentId === currentUser.id
  );

  const validateAndSetFile = (file: File) => {
    setError('');
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.zip') && !lower.endsWith('.rar')) {
      setError('Invalid archive format. Only .zip and .rar files are accepted.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError('File exceeds the 25 MB limit.');
      return;
    }
    setPickedFile({ name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)) });
  };

  const handleUpload = () => {
    if (!assignment) return;
    const finalFile = pickedFile ?? {
      name: `Lab_Solution_${currentUser.fullName.replace(/\s+/g, '_')}.zip`,
      sizeKb: 2450,
    };
    onSubmitSolution(assignment.id, finalFile.name, finalFile.sizeKb);
    setPickedFile(null);
  };

  if (!assignment) return null;

  const isPastDeadline = new Date() > new Date(assignment.deadline);

  return (
    <div className="two-col">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Submit Laboratory Assignment</h3>
          <span className={`badge ${isPastDeadline ? 'badge-red' : 'badge-green'}`}>
            {isPastDeadline ? 'Past Deadline (Late Penalty)' : 'Open for Submission'}
          </span>
        </div>

        <div className="form-group">
          <label className="form-label">Select Assignment</label>
          <select
            className="select"
            value={assignment.id}
            onChange={(e) => {
              setSelectedAsgId(e.target.value);
              setError('');
            }}
          >
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} (Due {new Date(a.deadline).toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>

        <p style={{ fontSize: 13.5, color: '#475569', marginTop: 0 }}>{assignment.instructions}</p>

        <div
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) validateAndSetFile(file);
          }}
        >
          <div style={{ fontWeight: 700, color: '#1d4ed8', marginBottom: 6 }}>
            Drag &amp; drop your solution archive here
          </div>
          <div style={{ fontSize: 12.5, color: '#475569', marginBottom: 12 }}>
            Allowed formats: <code>.zip</code>, <code>.rar</code> • Maximum size: 25 MB
          </div>
          <input
            type="file"
            accept=".zip,.rar"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) validateAndSetFile(file);
            }}
          />
        </div>

        {error && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 10 }}>{error}</p>}

        {pickedFile && (
          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: 8,
              fontSize: 13,
            }}
          >
            Selected: <strong>{pickedFile.name}</strong> ({(pickedFile.sizeKb / 1024).toFixed(2)} MB)
          </div>
        )}

        <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" onClick={handleUpload}>
            {existing ? 'Resubmit Solution Archive' : 'Upload Solution Archive'}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Submission Status &amp; Evaluation</h3>
        </div>

        {!existing ? (
          <p style={{ color: '#64748b', fontSize: 13.5 }}>
            No submission recorded yet for this assignment. Select a <code>.zip</code> archive on the left (or click Upload Solution to test with a sample package).
          </p>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <span className={`badge ${existing.status === 'Graded' ? 'badge-green' : 'badge-amber'}`}>
                {existing.status}
              </span>
              <span className={`badge ${existing.isLate ? 'badge-red' : 'badge-blue'}`}>
                {existing.isLate ? 'Submitted Late' : 'On Time'}
              </span>
            </div>

            <div style={{ fontSize: 13.5, marginBottom: 14 }}>
              <div>
                <strong>Archive:</strong> {existing.fileName} ({(existing.fileSizeKb / 1024).toFixed(2)} MB)
              </div>
              <div>
                <strong>Timestamp:</strong> {existing.submittedAt}
              </div>
            </div>

            {existing.grade ? (
              <div
                style={{
                  padding: 14,
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 8,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Final Grade
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#16a34a', margin: '4px 0' }}>
                  {existing.grade.score} / 10.0
                </div>

                <div className="rubric-grid">
                  <div className="rubric-box">
                    <div style={{ fontSize: 11, color: '#64748b' }}>Code Quality (30%)</div>
                    <strong>{existing.grade.codeQuality}</strong>
                  </div>
                  <div className="rubric-box">
                    <div style={{ fontSize: 11, color: '#64748b' }}>Functionality (50%)</div>
                    <strong>{existing.grade.functionality}</strong>
                  </div>
                  <div className="rubric-box">
                    <div style={{ fontSize: 11, color: '#64748b' }}>Docs &amp; Tests (20%)</div>
                    <strong>{existing.grade.documentation}</strong>
                  </div>
                </div>

                <div style={{ fontSize: 13, marginTop: 8 }}>
                  <strong>Instructor Feedback ({existing.grade.gradedBy}):</strong>
                  <p style={{ margin: '4px 0 0', color: '#334155' }}>{existing.grade.feedback}</p>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748b' }}>
                Your archive has been received and is awaiting evaluation by the course instructor.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
