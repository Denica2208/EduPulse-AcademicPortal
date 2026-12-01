import { useState } from 'react';
import { UserAccount } from '../types/portal';

export interface AnnouncementItem {
  id: string;
  author: string;
  role: string;
  courseCode: string;
  title: string;
  body: string;
  pinned: boolean;
  postedAt: string;
  replies: { id: string; author: string; text: string; at: string }[];
}

interface AnnouncementsViewProps {
  currentUser: UserAccount;
  announcements: AnnouncementItem[];
  onPostAnnouncement: (title: string, courseCode: string, body: string, pinned: boolean) => void;
  onAddReply: (announcementId: string, text: string) => void;
}

export function AnnouncementsView({
  currentUser,
  announcements,
  onPostAnnouncement,
  onAddReply,
}: AnnouncementsViewProps) {
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('CEN-401');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onPostAnnouncement(title.trim(), courseCode, body.trim(), pinned);
    setTitle('');
    setBody('');
    setPinned(false);
  };

  return (
    <div>
      {(currentUser.role === 'Professor' || currentUser.role === 'Administrator') && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Broadcast Course Announcement</h3>
          </div>
          <form onSubmit={handlePublish}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Announcement Title</label>
                <input
                  className="input"
                  placeholder="e.g., Final Project Defense Schedule & GitHub Checklist"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Course</label>
                <select className="select" value={courseCode} onChange={(e) => setCourseCode(e.target.value)}>
                  <option value="CEN-401">CEN-401 (Project III)</option>
                  <option value="CEN-404">CEN-404 (Database Design)</option>
                  <option value="CEN-407">CEN-407 (SPM)</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="textarea"
                rows={2}
                placeholder="Write instructions or schedule updates..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
                Pin announcement to top
              </label>
              <button type="submit" className="btn btn-primary btn-sm">
                Publish Announcement
              </button>
            </div>
          </form>
        </div>
      )}

      {[...announcements]
        .sort((a, b) => Number(b.pinned) - Number(a.pinned))
        .map((item) => (
          <div key={item.id} className="card">
            <div className="card-header">
              <div>
                {item.pinned && (
                  <span className="badge badge-amber" style={{ marginRight: 6 }}>
                    Pinned
                  </span>
                )}
                <span className="badge badge-blue" style={{ marginRight: 8 }}>
                  {item.courseCode}
                </span>
                <strong style={{ fontSize: 15.5 }}>{item.title}</strong>
              </div>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                {item.author} ({item.role}) • {item.postedAt}
              </span>
            </div>

            <p style={{ margin: '0 0 14px', fontSize: 14 }}>{item.body}</p>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
                Discussion &amp; Q&amp;A ({item.replies.length})
              </div>
              {item.replies.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: '8px 10px',
                    background: 'var(--surface-alt)',
                    borderRadius: 8,
                    marginBottom: 6,
                    fontSize: 13,
                  }}
                >
                  <strong>{r.author}</strong>{' '}
                  <span style={{ fontSize: 11.5, color: '#64748b' }}>• {r.at}</span>
                  <div>{r.text}</div>
                </div>
              ))}

              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input
                  className="input"
                  placeholder="Ask a question or post a reply..."
                  value={replyDrafts[item.id] ?? ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                />
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const txt = (replyDrafts[item.id] ?? '').trim();
                    if (!txt) return;
                    onAddReply(item.id, txt);
                    setReplyDrafts((prev) => ({ ...prev, [item.id]: '' }));
                  }}
                >
                  Reply
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}
