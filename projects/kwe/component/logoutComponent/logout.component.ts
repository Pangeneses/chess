import { Component, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'lib-component-logout',
  imports: [],
  templateUrl: './logout.component.html',
  styleUrl: './logout.component.scss',
})
export class LogoutComponent {

  constructor(private router: Router) {}

  onReturn() {

  }

  onLogout() {

    this.router.navigate(['/headlines']);

    window.location.reload();

  }

}
