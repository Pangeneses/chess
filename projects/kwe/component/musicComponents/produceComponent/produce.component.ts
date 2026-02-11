import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { AlbumService } from '../../../service/albumService/album.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-produce',
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterLink, RouterLinkActive],
  templateUrl: './produce.component.html',
  styleUrls: ['./produce.component.scss'],
})
export class ProduceComponent implements OnInit {
  readonly ALBUM_REPO = environment.endpoints.cerberus.public + '/album';

  CurrentProduce: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private albumService: AlbumService,
  ) {}

  ngOnInit(): void {
    const navigation = this.router.currentNavigation();
    const stateProduce = navigation?.extras?.state?.['produce'] || history.state?.produce;

    if (stateProduce) {
      this.CurrentProduce = stateProduce;
      console.log(this.CurrentProduce);
      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe((params) => {
      const albumID = params['id'];

      if (albumID) {
        this.loadProduce(albumID);
      } else {
        this.error = 'No Album ID provided.';
        this.loading = false;
      }
    });
  }

  loadProduce(albumID: string) {
    this.loading = true;

    const produceData = this.albumService.getAlbumByID(albumID);

    if (!produceData) {
      this.error = 'Produce not found.';
      this.loading = false;
      return;
    }

    this.CurrentProduce = produceData;
    this.loading = false;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
