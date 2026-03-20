import { Injectable } from '@angular/core';

import { AuthService } from '../authService/auth.service';

import { UserService } from '../../service/userService/user.service';
import { UsersService } from '../usersService/users.service';

@Injectable({ providedIn: 'root' })
export class Reset {
  constructor(
    private authService: AuthService,
    private userService: UserService,
    private usersService: UsersService,
  ) {}

  reset(): void {
    this.authService.clearToken();
    this.userService.clearCurrentUser();
    this.usersService.clearCurrentUsers();
    this.usersService.clearCurrentUsers();
  }

}
