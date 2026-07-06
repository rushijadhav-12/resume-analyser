export type UserRole = 'CANDIDATE' | 'RECRUITER';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: UserRole;
}
