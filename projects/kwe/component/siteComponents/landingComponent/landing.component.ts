import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-landing',
  imports: [],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent {

  IMAGE_REPO = environment.endpoints.baphomet.public;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ){}

  onEnter(): void {
    this.router.navigate(['/forum']);
    this.cdr.detectChanges();
  }

}