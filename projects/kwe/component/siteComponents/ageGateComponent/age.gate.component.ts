import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Reset } from '../../../service/appStateResetService/app.state.reset.service';
import { PlatformService } from '../../../service/platformService/platform.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-age-gate',
  imports: [CommonModule],
  templateUrl: './age.gate.component.html',
  styleUrl: './age.gate.component.scss',
})
export class AgeGateComponent implements OnInit {
  IMAGE_REPO = '';

  landingUrl = '';

  private pendingRoute = '';
  private pendingId = '';
  private isSharedLink = false;

  constructor(
    private platformService: PlatformService,
    private reset: Reset,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.IMAGE_REPO =
      environment.endpoints[
        this.platformService.platform as keyof typeof environment.endpoints
      ].public;
    this.landingUrl = `${this.IMAGE_REPO}/Landing.webp`;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const shareToken = params.get('shareToken');

    this.cdr.detectChanges();
      if (shareToken) {
        try {
          const decoded = this.decodeShareToken(shareToken);
          this.pendingRoute = decoded.route;
          this.pendingId = decoded.id;
          this.isSharedLink = true;

          sessionStorage.setItem('isSharedLink', 'true');

          this.reset.reset();
        } catch (error) {
          console.error('Invalid share token', error);
          this.router.navigate(['/']);
        }
      } else {
        sessionStorage.removeItem('isSharedLink');
        this.reset.reset();
      }
    });
  }

  onAgeVerified(isAdult: boolean): void {
    if (isAdult) {
      sessionStorage.setItem('ageVerified', 'true');
      if (this.isSharedLink) {
        this.navigateToTarget(this.pendingRoute, this.pendingId);
      } else {
        this.router.navigate(['/account']);
      }
    } else {
      window.location.href = 'https://www.google.com';
    }
  }

  private decodeShareToken(token: string): { route: string; id: string } {
    const decoded = atob(token);
    const [route, id] = decoded.split('|');
    return { route, id };
  }

  private navigateToTarget(route: string, id: string): void {
    if (route === 'thread') {
      this.router.navigate(['/thread'], {
        queryParams: { id },
        state: { sharedLink: true },
      });
    } else if (route === 'article') {
      this.router.navigate(['/article'], {
        queryParams: { id },
        state: { sharedLink: true },
      });
    } else if (route === 'video') {
      this.router.navigate(['/video'], {
        queryParams: { id },
        state: { sharedLink: true },
      });
    } else if (route === 'album') {
      this.router.navigate(['/album'], {
        queryParams: { id },
        state: { sharedLink: true },
      });
    } else if (route === 'artist') {
      this.router.navigate(['/artist'], {
        queryParams: { id },
        state: { sharedLink: true },
      });
    } else {
      this.router.navigate(['/']);
    }
  }
}
