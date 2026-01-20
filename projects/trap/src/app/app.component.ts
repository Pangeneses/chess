import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

import { PassportComponent } from '@kwe/component/passportComponent/passport.component'
import { TrapStateResetService } from './services/trapStateResetService/trap.state.reset.service';
import { UserService } from '@kwe/service/userService/user.service';

import { PassportForm } from '@kwe/component/passportComponent/passport.component';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-root',
  imports: [
    PassportComponent,
    RouterOutlet
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit {

  IMAGE_REPO = environment.endpoints.trap.public;

  PassportForm = PassportForm;

  title = 'It\'s A Trap Life';

  isEnter = false;
  isVerify = false;
  isPassport = false;
  isLoaded = false;

  constructor(
    private trapStateResetService: TrapStateResetService,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngAfterViewInit(): void {
    this.trapStateResetService.reset();
    this.userService.setCurrentUser(null);

    // Check if user already verified age and logged in
    const ageVerified = localStorage.getItem('ageVerified');
    const currentUser = this.userService.getCurrentUser();

    if (ageVerified && currentUser) {
      this.isLoaded = true;
      this.router.navigate(['/headlines']);
    } else if (ageVerified) {
      this.isPassport = true;
    } else {
      this.isEnter = true;
    }

    // Remove the NavigationEnd subscription that's blocking navigation
    // Only reset if user manually navigates to root
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        if (event.url === '/' && !this.isLoaded) {
          this.isEnter = true;
          this.isVerify = false;
          this.isPassport = false;
          this.isLoaded = false;
          this.userService.setCurrentUser(null);
          this.cdr.detectChanges();
        }
      });
  }

  onEnter(): void {
    this.isEnter = false;
    this.isVerify = true;
    this.isPassport = false;
    this.isLoaded = false;
    this.cdr.detectChanges();
  }

  onAgeVerified(isAdult: boolean): void {
    if (isAdult) {
      this.isEnter = false;
      this.isVerify = false;
      this.isPassport = true;
      this.isLoaded = false;
      localStorage.setItem('ageVerified', 'true');
      this.cdr.detectChanges();
    } else {
      window.location.href = 'https://www.google.com';
    }
  }

  onLogin(): void {
    this.isEnter = false;
    this.isVerify = false;
    this.isPassport = false;
    this.isLoaded = true;
    this.router.navigate(['/headlines']);
    this.cdr.detectChanges();
  }

}