import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-component-landing',
  imports: [],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit {
  landingUrl = '';

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
        this.landingUrl = '/public/Landing.webp';
  }

  ngOnInit(): void {
    this.cdr.reattach();
    this.cdr.detectChanges();
  }

  onEnter(): void {
    this.router.navigate(['/chess']).then(() => {
      this.cdr.detectChanges();
    });
  }
}
