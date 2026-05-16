import { Component, AfterContentInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserService } from 'src/app/service/user/user.service';

import { ContactComponent } from '../contact/contact.component';
import { LoginComponent } from '../login/login.component';
import { LogoutComponent } from '../logout/logout.component';

export enum PassportForm {
  Login = 'LOGIN',
  Forgot = 'FORGOT',
  User = 'PROFILE',
  Journal = 'JOURNAL',
  Wallet = 'WALLET',
  Settings = 'SETTINGS',
  Users = 'USERS',
  Contact = 'CONTACT',
  Logout = 'LOGOUT',
}

@Component({
  selector: 'app-component-passport',
  imports: [ContactComponent, LoginComponent, LogoutComponent, CommonModule],
  templateUrl: './passport.component.html',
  styleUrl: './passport.component.scss',
  host: {
    '[style.--passport-width]': 'width + "rem"',
    '[style.--passport-height]': 'height + "rem"',
  },
})
export class PassportComponent implements AfterContentInit {
  PassportForm = PassportForm;

  constructor(private userService: UserService) {}

  passportForm = PassportForm.Contact;

  width: number = 36.0;
  height: number = 34.0;

  @ViewChild('formContact') formContact!: ContactComponent;
  @ViewChild('formLogin') formLogin!: LoginComponent;
  @ViewChild('formLogout') formLogout!: LogoutComponent;

  ngAfterContentInit(): void {
    const user = this.userService.getCurrentUser();
    this.userService.verifyCurrentUser();
    if (user) {
      this.userService.getUserByID(user.ID).subscribe({
        error: (err) => {
          if (err.status === 404) {
            this.userService.clearCurrentUser();
          }
        },
      });
    }

    if (this.isTabContact == true) {
      this.passportForm = PassportForm.Contact;
    } else if (this.isTabLogin == true) {
      this.passportForm = PassportForm.Login;
    } else if (this.isTabLogout == true) {
      this.passportForm = PassportForm.Logout;
    }
  }

  isTabContact: boolean = true;
  isTabLogin: boolean = true;
  isTabLogout: boolean = true;

  update(): void {
    switch (this.passportForm) {
      case PassportForm.Contact:
        break;
      case PassportForm.Login:
        break;
      case PassportForm.Logout:
        break;
    }
  }

  onTab(tab: PassportForm) {
    switch (tab) {
      case PassportForm.Contact:
        this.passportForm = PassportForm.Contact;
        break;
      case PassportForm.Login:
        this.passportForm = PassportForm.Login;
        break;
      case PassportForm.Logout:
        this.passportForm = PassportForm.Logout;
        break;
    }
  }

  @Output() notify = new EventEmitter<void>();

  onExit(): void {
    this.notify.emit();
  }
}
