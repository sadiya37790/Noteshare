export type Branch = 'CSE' | 'ECE' | 'EEE' | 'MECH' | 'CIVIL' | 'IT' | 'Other';
export type NoteType = 'notes' | 'paper';
export type ReportReason = 'wrong_content' | 'spam' | 'copyright' | 'other';

export interface Profile {
  id: string;
  name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  branch: Branch;
  semester: number;
  subject: string;
  unit: string | null;
  type: NoteType;
  exam_year: number | null;
  file_urls: string[];
  helpful_count: number;
  download_count: number;
  is_hidden: boolean;
  created_at: string;
  profiles?: Profile | null;
}

export interface NoteWithProfile extends Note {
  profiles: Profile | null;
  user_has_voted?: boolean;
  user_has_bookmarked?: boolean;
  report_count?: number;
}

export interface Vote {
  user_id: string;
  note_id: string;
}

export interface Bookmark {
  user_id: string;
  note_id: string;
}

export interface Report {
  id: string;
  user_id: string;
  note_id: string;
  reason: ReportReason;
  created_at: string;
}

export interface UploadFormData {
  title: string;
  description: string;
  branch: Branch;
  semester: number;
  subject: string;
  unit: string;
  type: NoteType;
  exam_year: string;
  agreed_to_rights: boolean;
}

export const BRANCHES: Branch[] = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'Other'];

export const BRANCH_LABELS: Record<Branch, string> = {
  CSE:   'CSE',
  ECE:   'ECE',
  EEE:   'EEE',
  MECH:  'Mech',
  CIVIL: 'Civil',
  IT:    'IT',
  Other: 'Other',
};
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'wrong_content', label: 'Wrong / Incorrect content' },
  { value: 'spam',          label: 'Spam or irrelevant' },
  { value: 'copyright',     label: 'Copyright violation' },
  { value: 'other',         label: 'Other' },
];

export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
export const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const PAGE_SIZE = 12;
