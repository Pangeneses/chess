import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthModalService } from './service/authModal/auth.modal.services';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'House of Red Dragon';

  constructor(public authModal: AuthModalService) {}

  ngOnInit() {}
}
