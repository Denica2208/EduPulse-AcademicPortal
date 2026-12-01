export type UserRole = 'Student' | 'Professor' | 'Administrator';

export type AttendanceStatus = 'Present' | 'Absent' | 'Recovered';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  studyGroup: string;
  isActive: boolean;
  createdAt: string;
}

export interface LabModule {
  id: string;
  courseId: string;
  labNumber: number;
  title: string;
  description: string;
  guideFileName: string;
  guideSummary: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  labModuleId: string;
  title: string;
  instructions: string;
  maxScore: number;
  deadline: string; // ISO date string
  allowedExtensions: string[];
}

export interface GradeDetail {
  score: number;
  codeQuality: number;
  functionality: number;
  documentation: number;
  feedback: string;
  gradedAt: string;
  gradedBy: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studyGroup: string;
  fileName: string;
  fileSizeKb: number;
  submittedAt: string;
  isLate: boolean;
  status: 'Submitted' | 'Resubmitted' | 'Graded';
  grade?: GradeDetail;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  professorName: string;
  semester: string;
  groups: string[];
  description: string;
}

export interface AttendanceEntry {
  studentId: string;
  studentName: string;
  studyGroup: string;
  courseId: string;
  labs: Record<number, AttendanceStatus>;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  category: 'submission' | 'grade' | 'attendance' | 'admin' | 'course';
}
