import { useState } from 'react';
import { Assignment, Course } from '../types/portal';

interface CalendarViewProps {
  assignments: Assignment[];
  courses: Course[];
}

interface CalEvent {
  day: number;
  title: string;
  type: 'deadline' | 'recovery' | 'milestone';
  detail: string;
}

export function CalendarView({ assignments, courses }: CalendarViewProps) {
  const [selectedDay, setSelectedDay] = useState<number>(8);

  const events: CalEvent[] = [
    ...assignments.map((a) => {
      const dt = new Date(a.deadline);
      const crs = courses.find((c) => c.id === a.courseId);
      return {
        day: dt.getMonth() === 11 ? dt.getDate() : 15,
        title: `${crs?.code ?? 'LAB'}: ${a.title.slice(0, 22)}...`,
        type: 'deadline' as const,
        detail: `${a.title} — Due ${dt.toLocaleString()}`,
      };
    }),
    { day: 4, title: 'Lab Recovery Session #1', type: 'recovery', detail: 'Absence recovery lab for CEN 4.S1 A & CEN 4.S2 B (Room C12, 16:00).' },
    { day: 18, title: 'Lab Recovery Session #2', type: 'recovery', detail: 'Final laboratory absence recovery before exam eligibility lock.' },
    { day: 21, title: 'Final Project III Demo', type: 'milestone', detail: 'Final Report (40% of grade) live code & architecture defense.' },
  ];

  // Dec 2026 starts on Tuesday (offset 1 if Mon=0)
  const leadingBlanks = 1;
  const daysInDec = 31;
  const cells: (number | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: daysInDec }, (_, i) => i + 1),
  ];

  const selectedEvents = events.filter((e) => e.day === selectedDay);

  return (
    <div className="two-col">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Academic Schedule — December 2026</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            <span className="badge badge-blue">Deadline</span>
            <span className="badge badge-amber">Recovery</span>
            <span className="badge badge-purple">Milestone</span>
          </div>
        </div>

        <div className="calendar-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="cal-head">
              {d}
            </div>
          ))}
          {cells.map((day, idx) => {
            if (!day) return <div key={`blank-${idx}`} className="cal-cell cal-empty" />;
            const dayEvents = events.filter((e) => e.day === day);
            return (
              <div
                key={day}
                className={`cal-cell ${day === selectedDay ? 'cal-selected' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                <div className="cal-day-num">{day}</div>
                {dayEvents.map((ev, i) => (
                  <div key={i} className={`cal-pill cal-${ev.type}`}>
                    {ev.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Events on Dec {selectedDay}, 2026</h3>
        </div>
        {selectedEvents.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: 13.5 }}>
            No deadlines or sessions scheduled for December {selectedDay}. Click a highlighted day on the calendar to inspect details.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {selectedEvents.map((ev, i) => (
              <div
                key={i}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-alt)',
                }}
              >
                <span
                  className={`badge ${
                    ev.type === 'deadline'
                      ? 'badge-blue'
                      : ev.type === 'recovery'
                      ? 'badge-amber'
                      : 'badge-purple'
                  }`}
                >
                  {ev.type.toUpperCase()}
                </span>
                <div style={{ fontWeight: 700, marginTop: 6 }}>{ev.title}</div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{ev.detail}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
