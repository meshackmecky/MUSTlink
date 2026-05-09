export enum Role {
  STUDENT = 'STUDENT',
  LECTURER = 'LECTURER',
  CLASS_REPRESENTATIVE = 'CLASS_REPRESENTATIVE',
  DEPARTMENT_ADMIN = 'DEPARTMENT_ADMIN',
  UNIVERSITY_ADMIN = 'UNIVERSITY_ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum SessionStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  ENDED = 'ENDED'
}

export enum BackupStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface UserPayload {
  userId: string;
  role: Role;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface BackupLogEntry {
  id: string;
  type: 'full' | 'incremental';
  status: BackupStatus;
  sizeBytes: number;
  location: string;
  startedAt: Date;
  completedAt?: Date;
  errorMessage?: string;
}