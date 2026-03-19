import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

import {
  PassportComponent,
  PassportForm,
} from '../../../component/passportComponents/passportComponent/passport.component';

@Component({
  selector: 'app-component-account',
  imports: [PassportComponent],
  templateUrl: './account.component.html',
  styleUrls: ['./account.component.scss'],
})
export class AccountComponent {

  PassportForm = PassportForm;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ){}

  onLogin() {
    this.router.navigate(['/landing/dashboard']);
    this.cdr.detectChanges();
  }
}