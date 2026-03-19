import { Component, AfterContentInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LoginComponent } from '../loginComponent/login.component';
import { ForgotComponent } from '../forgotComponent/forgot.component';
import { ProfileComponent } from '../profileComponent/profile.component';
import { JournalComponent } from '../journalComponent/journal.component';
import { WalletComponent } from '../walletComponent/wallet.component';
import { SettingsComponent } from '../settingsComponent/settings.component';
import { UsersComponent } from '../usersComponent/users.component';
import { ContactComponent } from '../contactComponent/contact.component';
import { LogoutComponent } from '../logoutComponent/logout.component';

export enum PassportForm {
  Login = 'LOGIN',
  Forgot = 'FORGOT',
  Profile = 'PROFILE',
  Journal = 'JOURNAL',
  Wallet = 'WALLET',
  Settings = 'SETTINGS',
  Users = 'USERS',
  Contact = 'CONTACT',
  Logout = 'LOGOUT',
}

@Component({
  selector: 'app-component-passport',
  imports: [
    LoginComponent,
    ForgotComponent,
    ProfileComponent,
    JournalComponent,
    WalletComponent,
    SettingsComponent,
    UsersComponent,
    ContactComponent,
    LogoutComponent,
    CommonModule,
  ],
  templateUrl: './passport.component.html',
  styleUrl: './passport.component.scss',
  host: {
    '[style.--passport-width]': 'width + "rem"',
    '[style.--passport-height]': 'height + "rem"'
  },
})
export class PassportComponent implements AfterContentInit {
  PassportForm = PassportForm;

  constructor() {}

  @Input() passportForm = PassportForm.Login;

  @Input() width: number = 36.0;
  @Input() height: number = 34.0;

  @ViewChild('formLogin') formLogin!: LoginComponent;
  @ViewChild('formForgot') formForgot!: ForgotComponent;
  @ViewChild('formProfile') formProfile!: ProfileComponent;
  @ViewChild('formJournal') formJournal!: JournalComponent;
  @ViewChild('formWallet') formWallet!: WalletComponent;
  @ViewChild('formSettings') formSettings!: SettingsComponent;
  @ViewChild('formUsers') formUsers!: UsersComponent;
  @ViewChild('formContact') formContact!: ContactComponent;
  @ViewChild('formLogout') formLogout!: LogoutComponent;

  ngAfterContentInit(): void {
    if (this.isTabLogin == true) {
      this.passportForm = PassportForm.Login;
    } else if (this.isTabForgot == true) {
      this.passportForm = PassportForm.Forgot;
    } else if (this.isTabProfile == true) {
      this.passportForm = PassportForm.Profile;
    } else if (this.isTabJournal == true) {
      this.passportForm = PassportForm.Journal;
    } else if (this.isTabWallet == true) {
      this.passportForm = PassportForm.Wallet;
    } else if (this.isTabSettings == true) {
      this.passportForm = PassportForm.Settings;
    } else if (this.isTabUsers == true) {
      this.passportForm = PassportForm.Users;
    } else if (this.isTabContact == true) {
      this.passportForm = PassportForm.Contact;
    } else if (this.isTabLogout == true) {
      this.passportForm = PassportForm.Logout;
    }

    switch (this.passportForm) {
      case PassportForm.Login:
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
      case PassportForm.Forgot:
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
      case PassportForm.Profile:
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Journal:
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Wallet:
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Settings:
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Users:
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
      case PassportForm.Contact:
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Logout:
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
    }
  }

  @Output() loggedIn = new EventEmitter<void>();

  isTabUpdate: boolean = false;
  isTabDiscard: boolean = false;

  @Input() isTabExit: boolean = true;
  @Input() isTabClose: boolean = false;
  @Input() isBlurred: boolean = false;

  @Input() isTabLogin: boolean = false;
  @Input() isTabForgot: boolean = false;
  @Input() isTabProfile: boolean = false;
  @Input() isTabJournal: boolean = false;
  @Input() isTabWallet: boolean = false;
  @Input() isTabSettings: boolean = false;
  @Input() isTabUsers: boolean = false;
  @Input() isTabContact: boolean = false;
  @Input() isTabLogout: boolean = false;

  onLogin() {
    this.loggedIn.emit();
  }

  onUpdate() {
    switch (this.passportForm) {
      case PassportForm.Login:
        break;
      case PassportForm.Forgot:
        break;
      case PassportForm.Profile:
        this.formProfile.onUpdate();
        break;
      case PassportForm.Journal:
        this.formJournal.onUpdate();
        break;
      case PassportForm.Wallet:
        this.formWallet.onUpdate();
        break;
      case PassportForm.Settings:
        this.formSettings.onUpdate();
        break;
      case PassportForm.Users:
        break;
      case PassportForm.Contact:
        this.formContact.onUpdate();
        break;
      case PassportForm.Logout:
        break;
    }
  }

  @Output() clear = new EventEmitter<void>();

  onClear() {
    this.clear.emit();
  }

  onTab(tab: PassportForm) {
    switch (tab) {
      case PassportForm.Login:
        this.passportForm = PassportForm.Login;
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
      case PassportForm.Forgot:
        this.passportForm = PassportForm.Forgot;
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
      case PassportForm.Profile:
        this.passportForm = PassportForm.Profile;
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Journal:
        this.passportForm = PassportForm.Journal;
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Wallet:
        this.passportForm = PassportForm.Wallet;
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Settings:
        this.passportForm = PassportForm.Settings;
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Users:
        this.passportForm = PassportForm.Users;
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
      case PassportForm.Contact:
        this.passportForm = PassportForm.Contact;
        this.isTabUpdate = true;
        this.isTabDiscard = true;
        break;
      case PassportForm.Logout:
        this.passportForm = PassportForm.Logout;
        this.isTabUpdate = false;
        this.isTabDiscard = false;
        break;
    }
  }

  @Output() notify = new EventEmitter<void>();

  onExit() {
    this.notify.emit();
  }
}
