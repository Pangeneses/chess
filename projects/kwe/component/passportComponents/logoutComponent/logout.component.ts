import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { Reset } from 'src/app/reset';

@Component({
  selector: 'app-component-logout',
  imports: [],
  templateUrl: './logout.component.html',
  styleUrl: './logout.component.scss',
})
export class LogoutComponent {
  constructor(
    private reset: Reset,
    private router: Router) {}

  onReturn() {}

  onLogout() {
    this.reset.reset();
    
    this.router.navigate(['/']);

    window.location.reload();
  }
}
