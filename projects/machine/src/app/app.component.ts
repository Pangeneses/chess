import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import {
  PassportComponent,
  PassportForm,
} from '@geia/component/passportComponents/passportComponent/passport.component';

import { AuthModalService } from '@geia/service/authModalService/auth.modal.services';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PassportComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'Machine';
  PassportForm = PassportForm;

  constructor(public authModal: AuthModalService) {}
}
