import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { interval, Subscription } from 'rxjs';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { StreamExtended } from '../../../types/streamTypes/stream.types';

@Component({
  selector: 'app-component-collection',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.scss',
})
export class CollectionComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  streamChunk: StreamExtended[] = [];
  liveStreams: StreamExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private streamService: StreamService,
  ) {
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
  }

  onFiltersChanged(filters: Filter): void {
    //this.streamService.clearStreams();

    //this.filtered = filters;

    //this.fetch(this.filtered, undefined, 'down');
  }

}