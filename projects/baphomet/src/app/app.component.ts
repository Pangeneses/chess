import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

import { SplashComponent } from '@kwe/component/siteComponents/splashComponent/splash.component';
import { PassportComponent, PassportForm } from '@kwe/component/passportComponents/passportComponent/passport.component';

import { BaphometStateResetService } from './services/baphometStateResetService/baphomet.state.reset.service';
import { UserService } from '@kwe/service/userService/user.service';

import { environment } from '@kwe/environments/environment.prod';

@Component({
  selector: 'app-root',
  imports: [SplashComponent, PassportComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit {
  
  IMAGE_REPO = environment.endpoints.baphomet.public;

  PassportForm = PassportForm;

  title = 'Baphomet';

  isSplash = true;
  isVerify = false;
  isLogin = false;
  isLoaded = false;

  private hasInitialized = false;

  constructor(
    private baphometStateResetService: BaphometStateResetService,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  landingSrc: string = this.IMAGE_REPO + '/Landing.mp4';

  ngAfterViewInit(): void {
    this.baphometStateResetService.reset();
    this.userService.setCurrentUser(null);

    this.router.navigate(['/'], { replaceUrl: true });

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        if (event.url === '/' && this.hasInitialized && !this.isLoaded) {
          this.isSplash = true;
          this.isVerify = false;
          this.isLogin = false;
          this.isLoaded = false;
          this.userService.setCurrentUser(null);
          this.cdr.detectChanges();
        }
      });

    this.hasInitialized = true;
  }

  onSplashEnd(): void {
    this.isSplash = false;
    this.isVerify = true;
    this.isLogin = false;
    this.isLoaded = false;
    this.cdr.detectChanges();
  }

  onAgeVerified(isAdult: boolean): void {
    if (isAdult) {
      this.isSplash = false;
      this.isVerify = false;
      this.isLogin = true;
      this.isLoaded = false;
      localStorage.setItem('ageVerified', 'true');
      this.cdr.detectChanges();
    } else {
      window.location.href = 'https://www.google.com';
    }
  }

  onLogin(): void {
    this.isSplash = false;
    this.isVerify = false;
    this.isLogin = false;
    this.isLoaded = true;
    this.router.navigate(['/forum']);
    this.cdr.detectChanges();
  }
}
