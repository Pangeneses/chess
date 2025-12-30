import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, tap, throwError } from 'rxjs';

import { UserService } from '../userService/user.service';
import { AuthError } from '../../types/auth.types';

import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginUserService {

  readonly endpoints = environment.endpoints;

  constructor(
    private http: HttpClient,
    private userService: UserService
  ) {}

  loginUser(userName: string, userPassword: string) {

    return this.http
      .post<any>(`${this.endpoints.auth.baseV1}/users/login`, {
        UserName: userName,
        Password: userPassword,
      })
      .pipe(

        // 🔁 unify login + currentUser
        tap(res => {
          const form = this.userService.toForm(res.user);
          this.userService.setCurrentUser(form);
        }),

        map(() => true),

        // ❌ typed auth errors
        catchError((err: HttpErrorResponse) => {
          const authError: AuthError = {
            success: false,
            code: err.error?.code ?? 'SERVER_ERROR',
            message: err.error?.message ?? 'Login failed',
          };

          return throwError(() => authError);
        })
      );
  }
}
