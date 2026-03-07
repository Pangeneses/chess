import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class AuthModalService {
  private loginSuccess$ = new Subject<void>();
  private loginDismiss$ = new Subject<void>();

  private visible$ = new BehaviorSubject<boolean>(false);

  isVisible = toSignal(this.visible$, { initialValue: false });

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