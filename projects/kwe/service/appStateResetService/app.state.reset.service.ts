import { Injectable } from '@angular/core';

import { UserService } from '../userService/user.service';
import { UsersService } from '../usersService/users.service';

@Injectable({ providedIn: 'root' })
export class AppStateResetService {

  constructor(
    private userService: UserService,
    private usersService: UsersService,
  ) {}

  reset(): void {

    this.userService.clearCurrentUser();
    this.usersService.clearCurrentUsers();

  }
  
}
