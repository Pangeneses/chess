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

  private lastRoute = '';

  constructor(
    private redsStateResetService: RedsStateResetService,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  landingSrc: string = environment.endpoints.reds.public + '/Debug.mp4';

  ngAfterViewInit(): void {

    this.redsStateResetService.reset();

    this.userService.setCurrentUser(null);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {

        const currentUrl = event.urlAfterRedirects || event.url;

        if (this.lastRoute === currentUrl) return;

        this.lastRoute = currentUrl;

        if (['/', '/home', '/landing'].includes(currentUrl)) {

          if (!this.isLanding) {

            this.isLanding = true;
            this.isEnter = false;
            this.isPassport = false;
            this.isLoaded = false;

            this.userService.setCurrentUser(null);

            console.log('🔄 Reset current user — landing mode');

          }

        } else {
          this.isLanding = false;
          this.isLoaded = true;
          this.isEnter = false;
        }

        this.cdr.detectChanges();

      }

      );

  }

  onSplashEnd(): void {

    if (!this.isEnter) {
      this.isLanding = true;
      this.isEnter = true;
      this.cdr.detectChanges();
    }

  }

  navLogin(): void {

    this.isLanding = false;
    this.isEnter = false;
    this.isPassport = true;
    this.isLoaded = false;
    this.cdr.detectChanges();

  }

  onLogin(): void {

    this.isLanding = false;
    this.isEnter = false;
    this.isPassport = false;
    this.isLoaded = true;
    this.router.navigate(['/headlines']);
    this.cdr.detectChanges();

  }

}
