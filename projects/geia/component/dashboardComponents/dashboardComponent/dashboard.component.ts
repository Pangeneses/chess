import { Component } from '@angular/core';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-dashboard',
  imports: [],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  LANDING_API = environment.endpoints.sapphire.baseV1 + '/landing';
  SAPPHIRE_REPO = environment.endpoints.landing.public;

  wallpaperUrl = '';
  pangenesesUrl = '';

  constructor() {
    this.wallpaperUrl = this.SAPPHIRE_REPO + '/DefaultWallpaper.webp';
    this.pangenesesUrl = this.SAPPHIRE_REPO + '/Pangeneses.webp';
  }






}