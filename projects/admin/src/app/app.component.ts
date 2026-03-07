import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';

import {
  PassportComponent,
  PassportForm,
} from '@kwe/component/passportComponents/passportComponent/passport.component';

import { AuthModalService } from '@kwe/service/authModalService/auth.modal.services';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PassportComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'Admin';
  PassportForm = PassportForm;

  constructor(
    public router: Router,
    public authModal: AuthModalService,
    public cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.cdr.detectChanges();
      }
    });
  }
}
