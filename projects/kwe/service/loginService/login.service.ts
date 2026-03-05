import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, tap, throwError, Observable } from 'rxjs';

import { AuthService } from '../authService/auth.service';
import { PlatformService } from '../platformService/platform.service';
import { UserService } from '../userService/user.service';

import { environment } from '../../environments/environment';

import { AuthError, AuthErrorCode } from '../../types/authTypes/auth.types';
import { LoginResponse } from '../../types/userTypes/user.types';

@Injectable({ providedIn: 'root' })
export class LoginUserService {
  readonly endpoints = environment.endpoints;

  platform: string = '';

  constructor(
    private http: HttpClient,
    private platformService: PlatformService,
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
  ) {
    this.platform = this.platformService.platform;
  }

  loginUser(username: string, password: string): Observable<LoginResponse> {
    if (!username?.trim() || !password?.trim()) {
      return throwError(() =>
        this.createAuthError('INVALID_CREDENTIALS', 'Username and password are required'),
      );
    }

    return this.http
      .post<LoginResponse>(`${this.endpoints.auth.baseV1}/users/login`, {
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

          if (res.token) {
            this.authService.setToken(res.token);
          }

          if (
            (this.platform === 'baphomet' || this.platform === 'admin') &&
            res.user.Role !== 'Baphomet'
          ) {
            this.router.navigate(['/']);
            throw this.createAuthError('UNAUTHORIZED', 'Not allowed on this platform');
          }

          this.userService.setCurrentUser(res.user);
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
