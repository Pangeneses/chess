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

  isEnter = true; // Start with enter screen
  isVerify = false;
  isPassport = false;
  isLoaded = false;

  private hasInitialized = false; // Track first initialization

  constructor(
    private trapStateResetService: TrapStateResetService,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngAfterViewInit(): void {
    this.trapStateResetService.reset();
    this.userService.setCurrentUser(null);

    // Set up navigation listener BEFORE initial navigation
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        // Only reset if navigating to root AND we've already initialized AND not currently loaded
        if (event.url === '/' && this.hasInitialized && !this.isLoaded) {
          this.isEnter = true;
          this.isVerify = false;
          this.isPassport = false;
          this.isLoaded = false;
          this.userService.setCurrentUser(null);
          this.cdr.detectChanges();
        }
      });

    // Now navigate to root (won't trigger reset because hasInitialized is false)
    this.router.navigate(['/'], { replaceUrl: true }).then(() => {
      this.hasInitialized = true; // Mark as initialized after first navigation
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