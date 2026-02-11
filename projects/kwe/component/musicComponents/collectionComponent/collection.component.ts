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
  selector: 'app-component-broadcasts',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './broadcasts.component.html',
  styleUrl: './broadcasts.component.scss',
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
    this.streamService.streams$.subscribe((list) => {
      this.streamChunk = list;
      this.separateLiveStreams();
    });

    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.fetch(this.filtered, undefined, undefined);

    this.refreshSubscription = interval(30000).subscribe(() => {
      if (this.hasLiveStreams) {
        this.fetch(this.filtered, undefined, 'down');
      }
    });
  }

}