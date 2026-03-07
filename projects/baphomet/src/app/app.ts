import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import {
  PassportComponent,
  PassportForm,
} from '@kwe/component/passportComponents/passportComponent/passport.component';

import { AuthModalService } from '@kwe/service/authModalService/auth.modal.services';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PassportComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class AppComponent {
  PassportForm = PassportForm;
  constructor(public authModal: AuthModalService) {}
}