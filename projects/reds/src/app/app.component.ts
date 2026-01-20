import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

import { SplashComponent } from './component/splashComponent/splash.component';
import { PassportComponent } from '@kwe/component/passportComponent/passport.component';

import { RedsStateResetService } from './services/redsStateResetService/reds.state.reset.service';
import { UserService } from '@kwe/service/userService/user.service';

import { PassportForm } from '@kwe/component/passportComponent/passport.component';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-root',
  imports: [
    SplashComponent,
    PassportComponent,
    RouterOutlet
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit {

  PassportForm = PassportForm;

  title = 'Red Dragon Society';

  isLanding = true;
  isEnter = false;
  isPassport = false;
  isLoaded = false;

  private hasInitialized = false;

  constructor(
    private redsStateResetService: RedsStateResetService,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  landingSrc: string = environment.endpoints.reds.public + '/Debug.mp4';

  ngAfterViewInit(): void {
    console.log('ngAfterViewInit called');
    
    this.redsStateResetService.reset();
    this.userService.setCurrentUser(null);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        console.log('NavigationEnd:', event.url, 'hasInitialized:', this.hasInitialized, 'isLoaded:', this.isLoaded);

        const currentUrl = event.urlAfterRedirects || event.url;

        // Only reset to landing if navigating to root AND already initialized AND not currently loaded
        if (currentUrl === '/' && this.hasInitialized && !this.isLoaded) {
          console.log('RESETTING to landing screen');
          this.isLanding = true;
          this.isEnter = false;
          this.isPassport = false;
          this.isLoaded = false;
          this.userService.setCurrentUser(null);
          this.cdr.detectChanges();
        }
      });

    // Mark as initialized immediately
    this.hasInitialized = true;
  }

  onSplashEnd(): void {
    console.log('onSplashEnd called');
    if (!this.isEnter) {
      this.isLanding = true;
      this.isEnter = true;
      this.cdr.detectChanges();
    }
  }

  navLogin(): void {
    console.log('navLogin called');
    this.isLanding = false;
    this.isEnter = false;
    this.isPassport = true;
    this.isLoaded = false;
    this.cdr.detectChanges();
  }

  onLogin(): void {
    console.log('onLogin called - navigating to /headlines');
    this.isLanding = false;
    this.isEnter = false;
    this.isPassport = false;
    this.isLoaded = true;
    this.router.navigate(['/headlines']).then(success => {
      console.log('Navigation to /headlines result:', success);
    });
    this.cdr.detectChanges();
  }

}