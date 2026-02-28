import { Component, ChangeDetectorRef } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import {
  PassportComponent,
  PassportForm,
} from '../../../component/passportComponents/passportComponent/passport.component';

@Component({
  selector: 'app-root',
  imports: [PassportComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AccountComponent {

  PassportForm = PassportForm;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ){}

  onLogin() {
    this.router.navigate(['/forum']);
    this.cdr.detectChanges();
  }
}