export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'MISSING_CREDENTIALS'
  | 'SERVER_ERROR';

export interface AuthError {
  success: false;
  code: AuthErrorCode;
  message: string;
}
