import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

import { PlatformService } from '../../../service/platformService/platform.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-landing',
  imports: [],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit {
  IMAGE_REPO = '';

  landingUrl = '';

  constructor(
    private platformService: PlatformService,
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
    this.cdr.reattach();
    this.cdr.detectChanges();
  }

  onEnter(): void {
    this.router.navigate(['/landing/gate']).then(() => {
      this.cdr.detectChanges();
    });
  }
}
