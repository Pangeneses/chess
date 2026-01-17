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

  isLanding = true;
  isEnter = false;
  isPassport = false;
  isLoaded = false;

  private lastRoute = '';

  constructor(
    private trapStateResetService: TrapStateResetService,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngAfterViewInit(): void {

    this.trapStateResetService.reset();

    this.userService.setCurrentUser(null);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {

        const currentUrl = event.urlAfterRedirects || event.url;

        if (this.lastRoute === currentUrl) return;

        this.lastRoute = currentUrl;

        if (['/', '/home', '/landing'].includes(currentUrl)) {

          if (!this.isEnter) {

            this.isEnter = true;
            this.isPassport = false;
            this.isLoaded = false;

            this.userService.setCurrentUser(null);

            console.log('🔄 Reset current user — landing mode');

          }

        } else {
          this.isEnter = false;
          this.isLoaded = true;
        }

        this.cdr.detectChanges();

      }

      );

  }

  navLogin(): void {

    this.isEnter = false;
    this.isPassport = true;
    this.isLoaded = false;
    this.cdr.detectChanges();

  }

  onLogin(): void {

    this.isEnter = false;
    this.isPassport = false;
    this.isLoaded = true;
    this.router.navigate(['/headlines']);
    this.cdr.detectChanges();

  }

}
