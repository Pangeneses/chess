import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, tap, throwError, Observable, BehaviorSubject } from 'rxjs';

import { environment } from '../../environments/environment';

import { UserExtended } from '../../types/user/user.types';
import { AuthError, AuthErrorCode } from '../../types/auth/auth.types';
import { LoginResponse } from 'src/app/types/user/user.types';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  readonly USER_API = environment.endpoints.authorize.baseV1 + '/users';

  private currentUserSubject = new BehaviorSubject<UserExtended | null>(null);
  public currentUser$: Observable<UserExtended | null> = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user: UserExtended = JSON.parse(savedUser);
      this.currentUserSubject.next(user);
    }
  }

  setCurrentUser(user: UserExtended | null): void {
    if (user === null) {
      localStorage.removeItem('currentUser');
      this.currentUserSubject.next(null);
      return;
    }
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  clearCurrentUser(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): UserExtended | null {
    return this.currentUserSubject.value;
  }

  verifyCurrentUser(): void {
    const user = this.getCurrentUser();
    if (!user) return;

    this.getUserByID(user.ID).subscribe({
      error: (err) => {
        if (err.status === 404) {
          this.clearCurrentUser();
        }
      },
    });
  }

  getUserByID(id: string): Observable<any> {
    return this.http.get(`${this.USER_API}/${id}`);
  }
  
  loginUser(username: string, password: string): Observable<LoginResponse> {
    if (username?.trim() !== 'GuestUser') {
      if (!username?.trim() || !password?.trim()) {
        return throwError(() =>
          this.createAuthError('INVALID_CREDENTIALS', 'Username and password are required'),
        );
      }
    } else {
      password = '';
    }

    return this.http
      .post<LoginResponse>(`${environment.endpoints.authorize.baseV1}/users/login`, {
        Username: username,
        Password: password,
      })
      .pipe(
        tap((res) => {
          if (!res || !res.user) {
            throw this.createAuthError('USER_NOT_FOUND', 'User not found in response');
          }

          if (!res.user.ID || !res.user.Username) {
            throw this.createAuthError('INVALID_USER_DATA', 'Invalid user data received');
          }

          this.setCurrentUser(res.user);
        }),

        catchError((err: HttpErrorResponse | AuthError) => {
          if (this.isAuthError(err)) {
            return throwError(() => err);
          }
          const code = this.mapHttpErrorToCode(err);
          const message = err.error?.message ?? this.getDefaultMessage(code);
          return throwError(() => this.createAuthError(code, message));
        }),
      );
  }

  private createAuthError(code: AuthErrorCode, message: string): AuthError {
    return {
      success: false,
      code,
      message,
      name: 'AuthError',
    } as AuthError;
  }

  private isAuthError(err: any): err is AuthError {
    return err && typeof err === 'object' && 'code' in err && 'success' in err;
  }

  private mapHttpErrorToCode(err: HttpErrorResponse): AuthErrorCode {
    if (err.status === 401) return 'UNAUTHORIZED';
    if (err.status === 403) return 'FORBIDDEN';
    if (err.status === 0) return 'NETWORK_ERROR';

    return (err.error?.code as AuthErrorCode) ?? 'SERVER_ERROR';
  }

  private getDefaultMessage(code: AuthErrorCode): string {
    const messages: Record<AuthErrorCode, string> = {
      INVALID_CREDENTIALS: 'Invalid username or password',
      USER_NOT_FOUND: 'User not found',
      INVALID_USER_DATA: 'Invalid user data',
      SERVER_ERROR: 'Server error occurred',
      NETWORK_ERROR: 'Network error occurred',
      UNAUTHORIZED: 'You do not have access to this platform',
      FORBIDDEN: 'Access forbidden',
    };
    return messages[code] || 'An error occurred';
  }
}