import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-broadcast',
  imports: [
    CommonModule, 
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './broadcast.component.html',
  styleUrls: ['./broadcast.component.scss'],
})
export class BroadcastComponent implements OnInit {

  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentStream: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private streamService: StreamService,
  ) { }

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {

      const streamID = params['id'];

      if (streamID) {

        this.loadStream(streamID);

      } else {

        this.error = 'No Stream ID provided.';

        this.loading = false;

      }

    });

  }

  loadStream(streamID: string) {

    this.loading = true;

    const streamData = this.streamService.getStreamByID(streamID);

    if (!streamData) {

      this.error = 'Stream not found.';

      this.loading = false;

      return;

    }

    this.CurrentStream = streamData;
    this.loading = false;

  }

}
