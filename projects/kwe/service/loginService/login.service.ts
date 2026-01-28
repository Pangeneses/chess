import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, tap, throwError, Observable } from 'rxjs';

import { UserService } from '../userService/user.service';
import { AuthError, AuthErrorCode } from '../../types/auth.types';
import { environment } from '../../environments/environment';

interface LoginResponse {
  user?: {
   ID: string,
   Avatar: string,
   UserBio: string,
   UserName:  string,
   FirstName:  string,
   LastName:  string,
   AddressOne:  string,
   AddressTwo:  string,
   City:  string,
   Region:  string,
   Post:  string,
   Country:  string,
   EMail:  string,
   Cellphone:  string,
   DateOfBirth:  string,
   Password:  string,
   ReEnter:  string,
   Role:  string,
   CreatedDate:  string,
  };
  token?: string;
}

@Injectable({ providedIn: 'root' })
export class LoginUserService {

  readonly endpoints = environment.endpoints;

  constructor(
    private http: HttpClient,
    private userService: UserService
  ) {}

  loginUser(userName: string, userPassword: string): Observable<boolean> {

    if (!userName?.trim() || !userPassword?.trim()) {    
      return throwError(() => this.createAuthError(
        'INVALID_CREDENTIALS',
        'Username and password are required'
      ));
    }

    return this.http
      .post<LoginResponse>(`${this.endpoints.auth.baseV1}/users/login`, {
        UserName: userName,
        Password: userPassword,
      })
      .pipe(
        tap(res => {
          if (!res || !res.user) {
            throw this.createAuthError('USER_NOT_FOUND', 'User not found in response');
          }
          if (!res.user.ID || !res.user.UserName) {
            throw this.createAuthError('INVALID_USER_DATA', 'Invalid user data received');
          }

          const form = this.userService.toForm(res.user);
          this.userService.setCurrentUser(form);
        }),

        map(() => true),

        catchError((err: HttpErrorResponse | AuthError) => {
          // If it's already an AuthError, just rethrow it
          if (this.isAuthError(err)) {
            return throwError(() => err);
          }

          // Handle HTTP errors
          const code = this.mapHttpErrorToCode(err);
          const message = err.error?.message ?? this.getDefaultMessage(code);
          
          return throwError(() => this.createAuthError(code, message));
        })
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
      'INVALID_CREDENTIALS': 'Invalid username or password',
      'USER_NOT_FOUND': 'User not found',
      'INVALID_USER_DATA': 'Invalid user data',
      'SERVER_ERROR': 'Server error occurred',
      'NETWORK_ERROR': 'Network error occurred',
      'UNAUTHORIZED': 'Unauthorized access',
      'FORBIDDEN': 'Access forbidden',
    };
    return messages[code] || 'An error occurred';
  }
}