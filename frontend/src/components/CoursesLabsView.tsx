import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Download, FileCode2, Plus, Upload } from 'lucide-react';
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

const ACCENTS = ['', 'accent-emerald', 'accent-amber'];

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
    <div className="fade-in">
      {/* Visual Course Selector Cards */}
      <div className="course-pills">
        {courses.map((course, idx) => {
          const labCount = labs.filter((l) => l.courseId === course.id).length;
          const asgCount = assignments.filter((a) => a.courseId === course.id).length;
          return (
            <div
              key={course.id}
              className={`course-card ${ACCENTS[idx % ACCENTS.length]} ${
                course.id === activeCourse?.id ? 'selected' : ''
              }`}
              onClick={() => setSelectedCourseId(course.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge badge-blue">{course.code}</span>
                <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{course.semester}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{course.name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 12 }}>
                {course.professorName} • {labCount} labs • {asgCount} assignments
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {course.groups.map((g) => (
                  <span key={g} className="badge badge-gray">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Course Details + Publish Button */}
      {activeCourse && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title" style={{ fontSize: 17 }}>
                <BookOpen size={18} color="var(--primary)" />
                <span>
                  {activeCourse.code}: {activeCourse.name}
                </span>
              </h2>
              <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--muted)' }}>
                {activeCourse.description}
              </p>
            </div>
            {currentUser.role === 'Professor' && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setNewLabId(courseLabs[0]?.id ?? '');
                  setShowNewForm((v) => !v);
                }}
              >
                <Plus size={15} />
                <span>{showNewForm ? 'Cancel' : 'Publish New Assignment'}</span>
              </button>
            )}
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateSubmit}
              style={{
                marginTop: 12,
                padding: 16,
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                borderRadius: 12,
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

      {/* Lab Modules */}
      {courseLabs.map((lab) => {
        const labAssignments = assignments.filter((a) => a.labModuleId === lab.id);
        return (
          <div key={lab.id} className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="kpi-icon" style={{ width: 34, height: 34, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                  <FileCode2 size={17} />
                </div>
                <div>
                  <span className="badge badge-blue" style={{ marginRight: 8 }}>
                    Lab {lab.labNumber}
                  </span>
                  <strong style={{ fontSize: 15 }}>{lab.title}</strong>
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => handleDownloadGuide(lab)}>
                <Download size={14} />
                <span>Guide ({lab.guideFileName})</span>
              </button>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {lab.description}
            </p>

            {labAssignments.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {labAssignments.map((asg) => {
                  const mySub = submissions.find(
                    (s) => s.assignmentId === asg.id && s.studentId === currentUser.id
                  );
                  const allCount = submissions.filter((s) => s.assignmentId === asg.id).length;

                  return (
                    <div key={asg.id} className="item-row">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{asg.title}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{asg.instructions}</div>
                        <div style={{ fontSize: 12, color: 'var(--primary)', marginTop: 4, fontWeight: 600 }}>
                          Deadline: {new Date(asg.deadline).toLocaleString()} • Max Score: {asg.maxScore}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {currentUser.role === 'Student' ? (
                          <>
                            {mySub?.status === 'Graded' && (
                              <span className="badge badge-green">
                                <CheckCircle2 size={12} /> {mySub.grade?.score} / 10
                              </span>
                            )}
                            {mySub && mySub.status !== 'Graded' && (
                              <span className="badge badge-amber">
                                <Clock size={12} /> Submitted
                              </span>
                            )}
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => onOpenSubmit(asg)}
                            >
                              <Upload size={13} />
                              <span>{mySub ? 'View / Resubmit' : 'Submit Solution'}</span>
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
