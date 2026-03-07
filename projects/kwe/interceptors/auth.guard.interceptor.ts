import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { UserService } from '../service/userService/user.service';
import { map, take } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private userService: UserService, private router: Router) {}

  canActivate() {
    const isSharedLink = sessionStorage.getItem('isSharedLink') === 'true';

    return this.userService.currentUser$.pipe(
      take(1),
      map(user => {
        if (!user || user.Username === 'guestuser') {
          if (isSharedLink) return true;
          this.router.navigate(['/']);
          return false;
        }
        return true;
      })
    );
  }
}