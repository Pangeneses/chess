import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthModalService {
  private loginSuccess$ = new Subject<void>();
  private loginDismiss$ = new Subject<void>();

  isVisible = false;

  showLoginModal(): Observable<void> {
    this.isVisible = true;
    return this.loginSuccess$.asObservable();
  }

  resolveLogin(): void {
    this.isVisible = false;
    this.loginSuccess$.next();
  }

  dismissLogin(): void {
    this.isVisible = false;
    this.loginDismiss$.next();
  }
}