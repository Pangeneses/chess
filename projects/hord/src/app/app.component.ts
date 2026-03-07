import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthModalService } from '@kwe/service/authModalService/auth.modal.services';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'HoRDHouse of Red Dragon';

  constructor(public authModal: AuthModalService) {}
}
