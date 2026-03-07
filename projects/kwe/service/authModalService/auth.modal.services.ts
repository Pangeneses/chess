import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthModalService {
  private loginSuccess$ = new Subject<void>();
  private loginDismiss$ = new Subject<void>();

  private visible$ = new BehaviorSubject<boolean>(false);
  isVisible$ = this.visible$.asObservable();

  get isVisible(): boolean {
    return this.visible$.value;
  }

  showLoginModal(): Observable<void> {
    this.visible$.next(true);
    return this.loginSuccess$.asObservable();
  }

  resolveLogin(): void {
    this.visible$.next(false);
    this.loginSuccess$.next();
  }

  dismissLogin(): void {
    this.visible$.next(false);
    this.loginDismiss$.next();
  }
}