import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-artist',
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './artist.component.html',
  styleUrls: ['./artist.component.scss'],
})
export class ArtistComponent implements OnInit {

  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentArtist: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private artistService: ArtistService,
  ) { }

  ngOnInit(): void {
    
    const navigation = this.router.currentNavigation();
    const stateArtist = navigation?.extras?.state?.['artist'] || history.state?.artist;

    if (stateArtist) {
      this.CurrentArtist = stateArtist;
      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe((params) => {
      const artistID = params['id'];

      if (artistID) {
        this.loadArtist(artistID);
      } else {
        this.error = 'No Artist ID provided.';
        this.loading = false;
      }
    });
  }

  loadArtist(artistID: string) {
    this.loading = true;

    const artistData = this.artistService.getArtistByID(artistID);

    if (!artistData) {
      this.error = 'Artist not found.';
      this.loading = false;
      return;
    }

    this.CurrentArtist = artistData;
    this.loading = false;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}