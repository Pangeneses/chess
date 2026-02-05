import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { PassportComponent } from '../../passportComponents/passportComponent/passport.component';

import { UserService } from '../../../service/userService/user.service';
import { PlatformService } from '../../../service/platformService/platform.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-header',
  imports: [PassportComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  readonly IMAGE_REPO: string = '';

  userForm: FormGroup | null = null;

  usersName = '';

  @Input() Banner: string = '';

  constructor(
    private router: Router,
    private userService: UserService,
    private platformService: PlatformService,
  ) {
    this.IMAGE_REPO =
      environment.endpoints[
        this.platformService.platform as keyof typeof environment.endpoints
      ].public;
  }

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((userForm) => {
      this.userForm = userForm;

      if (userForm) {
        this.usersName = userForm.get('UserName')?.value || 'Guest';
      } else {
        this.usersName = '';
        console.log('No user logged in');
      }
    });
  }

  onPassport(): void {
    this.isPassport = true;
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
