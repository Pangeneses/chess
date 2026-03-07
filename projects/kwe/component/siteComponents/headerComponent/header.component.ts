import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

import { PassportComponent } from '../../passportComponents/passportComponent/passport.component';

import { UserService } from '../../../service/userService/user.service';
import { LoginUserService } from '../../../service/loginService/login.service';
import { PlatformService } from '../../../service/platformService/platform.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-header',
  imports: [PassportComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  readonly IMAGE_REPO: string = '';

  platform = '';

  isLoading = false;

  @Output() userChanged = new EventEmitter<UserExtended>();

  usersName = '';

  @Input() CurrentUser: UserExtended | null = null;

  @Input() Banner: string = '';

  constructor(
    private router: Router,
    private userService: UserService,
    private loginUserService: LoginUserService,
    private platformService: PlatformService,
  ) {
    this.platform = this.platformService.platform;
    this.IMAGE_REPO =
      environment.endpoints[
        this.platformService.platform as keyof typeof environment.endpoints
      ].public;
  }

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser) {
        this.usersName = this.CurrentUser.Username;
        this.userChanged.emit(this.CurrentUser);
        return;
      }

      const isSharedLink = sessionStorage.getItem('isSharedLink') === 'true';
      const currentUrl = this.router.url;
      const isAuthRoute =
        currentUrl === '/' || currentUrl === '/landing' || currentUrl === '/account';

      if (isSharedLink) {
        this.loginUserService.loginUser('guestuser', 'GuestPassword!555').subscribe({
          next: () => {
            this.isLoading = false;
            sessionStorage.setItem('isSharedLink', 'false');
          },
        });
        return;
      }

      if (!isAuthRoute) {
        this.router.navigate(['/']);
      }
    });
  }

  onPassport(): void {
    if (this.usersName !== 'guestuser') this.isPassport = true;
  }

  onClosePassport() {
    this.isPassport = false;
  }

  onNavigate001(): void {
    this.router.navigate(['/forum']);
  }

  onNavigate002(): void {
    this.router.navigate(['/repository']);
  }

  onNavigate003(): void {
    this.router.navigate(['/movies']);
  }

  onNavigate004(): void {
    this.router.navigate(['/broadcasts']);
  }

  onNavigate005(): void {
    this.router.navigate(['/collection']);
  }

  onNavigate006(): void {
    this.router.navigate(['/artists']);
  }

  onNavigate007(): void {
    if (this.platformService.platform === 'reds') {
      window.location.href = 'https://houseofreddragon.com';
    } else if (this.platformService.platform === 'admin') {
      window.location.href = 'https://baphomet.houseofreddragon.com';
    } else if (this.platformService.platform === 'hord') {
      this.router.navigate(['/vendors']);
    } else if (this.platformService.platform === 'baphomet') {
      this.router.navigate(['/vendors']);
    }
  }

  isPassport = false;
}
