import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-album',
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './album.component.html',
  styleUrl: './album.component.scss',
})
export class AlbumComponent implements OnInit {
  readonly ALBUM_REPO = environment.endpoints.cerberus.public + '/album';

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private albumService: AlbumService,
  ) {
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
  }

}