import { Component, DOCUMENT, inject } from '@angular/core';

import {  } from '@angular/core';

import { environment } from '@geia/environments/environment';

@Component({
  selector: 'app-component-dashboard',
  imports: [],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  LANDING_API = environment.endpoints.sapphire.baseV1 + '/landing';
  SAPPHIRE_REPO = environment.endpoints.landing.public;

  private doc = inject(DOCUMENT);

  wallpaperUrl = '';
  bannerUrl = '';
  iridiumUrl = '';

  constructor() {
    this.wallpaperUrl = this.SAPPHIRE_REPO + '/DefaultWallpaper.webp';
    this.bannerUrl = this.SAPPHIRE_REPO + '/CelticBanner.webp';
    this.iridiumUrl = this.SAPPHIRE_REPO + '/Landing.webp';
  }

  machine() {
    console.log("hai");
    this.doc.location.href = 'https://cobalt.pangeneses.com/machine/';
  }




}