export type AuthErrorCode = 
  | 'INVALID_CREDENTIALS'
  | 'USER_NOT_FOUND'
  | 'INVALID_USER_DATA'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN';

export interface AuthError extends Error {
  success: false;
  code: AuthErrorCode;
  message: string;
}
