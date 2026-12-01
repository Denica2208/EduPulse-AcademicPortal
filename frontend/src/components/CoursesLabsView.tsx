import { useState } from 'react';
import { Assignment, Course, LabModule, Submission, UserAccount } from '../types/portal';

interface CoursesLabsViewProps {
  currentUser: UserAccount;
  courses: Course[];
  labs: LabModule[];
  assignments: Assignment[];
  submissions: Submission[];
  onOpenSubmit: (assignment: Assignment) => void;
  onCreateAssignment: (asg: Omit<Assignment, 'id'>) => void;
  onNotify: (msg: string) => void;
}

export function CoursesLabsView({
  currentUser,
  courses,
  labs,
  assignments,
  submissions,
  onOpenSubmit,
  onCreateAssignment,
  onNotify,
}: CoursesLabsViewProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id ?? '');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLabId, setNewLabId] = useState('');
  const [newDeadline, setNewDeadline] = useState('2026-12-20T23:59');
  const [newInstructions, setNewInstructions] = useState('');

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const courseLabs = labs
    .filter((l) => l.courseId === activeCourse?.id)
    .sort((a, b) => a.labNumber - b.labNumber);

  const handleDownloadGuide = (lab: LabModule) => {
    const content = `# ${activeCourse?.name}\n## Lab ${lab.labNumber}: ${lab.title}\n\n${lab.description}\n\n### Summary\n${lab.guideSummary}\n`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = lab.guideFileName;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${lab.guideFileName}`);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !newTitle.trim()) return;
    onCreateAssignment({
      courseId: activeCourse.id,
      labModuleId: newLabId || courseLabs[0]?.id || '',
      title: newTitle.trim(),
      instructions: newInstructions.trim() || 'Upload your completed solution archive (.zip).',
      maxScore: 10,
      deadline: newDeadline,
      allowedExtensions: ['.zip', '.rar'],
    });
    setNewTitle('');
    setNewInstructions('');
    setShowNewForm(false);
  };

  return (
    <div>
      <div className="filter-bar">
        {courses.map((course) => (
          <button
            key={course.id}
            className={`btn ${course.id === activeCourse?.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedCourseId(course.id)}
          >
            {course.code} — {course.name}
          </button>
        ))}
      </div>

      {activeCourse && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title" style={{ fontSize: 18 }}>
                {activeCourse.code}: {activeCourse.name}
              </h2>
              <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                Instructor: <strong>{activeCourse.professorName}</strong> • {activeCourse.semester} • Groups:{' '}
                {activeCourse.groups.join(', ')}
              </div>
            </div>
            {currentUser.role === 'Professor' && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setNewLabId(courseLabs[0]?.id ?? '');
                  setShowNewForm((v) => !v);
                }}
              >
                {showNewForm ? 'Cancel' : '+ Publish New Assignment'}
              </button>
            )}
          </div>
          <p style={{ margin: 0, fontSize: 14, color: '#334155' }}>{activeCourse.description}</p>

          {showNewForm && (
            <form
              onSubmit={handleCreateSubmit}
              style={{
                marginTop: 16,
                padding: 16,
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: 8,
              }}
            >
              <h4 style={{ margin: '0 0 12px' }}>Publish New Lab Assignment</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Assignment Title</label>
                  <input
                    className="input"
                    placeholder="e.g., Lab 4 – Final Integration & Testing"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Lab Module</label>
                  <select className="select" value={newLabId} onChange={(e) => setNewLabId(e.target.value)}>
                    {courseLabs.map((l) => (
                      <option key={l.id} value={l.id}>
                        Lab {l.labNumber}: {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Deadline</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Instructions</label>
                  <input
                    className="input"
                    placeholder="Deliverables, required tests, and archive format..."
                    value={newInstructions}
                    onChange={(e) => setNewInstructions(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-success btn-sm">
                Publish Assignment
              </button>
            </form>
          )}
        </div>
      )}

      {courseLabs.map((lab) => {
        const labAssignments = assignments.filter((a) => a.labModuleId === lab.id);
        return (
          <div key={lab.id} className="card">
            <div className="card-header">
              <div>
                <span className="badge badge-blue" style={{ marginRight: 8 }}>
                  Lab {lab.labNumber}
                </span>
                <strong style={{ fontSize: 15.5 }}>{lab.title}</strong>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => handleDownloadGuide(lab)}>
                Download Guide ({lab.guideFileName})
              </button>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: '#475569' }}>{lab.description}</p>

            {labAssignments.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {labAssignments.map((asg) => {
                  const mySub = submissions.find(
                    (s) => s.assignmentId === asg.id && s.studentId === currentUser.id
                  );
                  const allCount = submissions.filter((s) => s.assignmentId === asg.id).length;

                  return (
                    <div
                      key={asg.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        flexWrap: 'wrap',
                        padding: '12px 14px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{asg.title}</div>
                        <div style={{ fontSize: 12.5, color: '#64748b' }}>
                          {asg.instructions}
                        </div>
                        <div style={{ fontSize: 12, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>
                          Deadline: {new Date(asg.deadline).toLocaleString()} • Max Score: {asg.maxScore}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {currentUser.role === 'Student' ? (
                          <>
                            {mySub?.status === 'Graded' && (
                              <span className="badge badge-green">
                                Grade: {mySub.grade?.score} / 10
                              </span>
                            )}
                            {mySub && mySub.status !== 'Graded' && (
                              <span className="badge badge-amber">Submitted</span>
                            )}
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => onOpenSubmit(asg)}
                            >
                              {mySub ? 'View / Resubmit' : 'Submit Solution'}
                            </button>
                          </>
                        ) : (
                          <span className="badge badge-purple">{allCount} submissions</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
