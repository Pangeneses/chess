import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterOutlet } from '@angular/router';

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
export class AppComponent implements OnInit {
  title = 'House of Red Dragon';

  PassportForm = PassportForm;

  constructor(
    public authModal: AuthModalService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.authModal.isVisible$.subscribe(() => {
      this.cdr.detectChanges();
    });
  }
}