import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { Reset } from '../../../service/appStateResetService/app.state.reset.service';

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
    
    this.router.navigate(['/landing']);

    window.location.reload();
  }
}
