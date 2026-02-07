import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-stream',
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterLink, RouterLinkActive],
  templateUrl: './stream.component.html',
  styleUrls: ['./stream.component.scss'],
})
export class StreamComponent implements OnInit {
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/stream';

  CurrentStream: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private streamService: StreamService,
  ) {}

  ngOnInit(): void {
    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'] || history.state?.stream;

    if (stateStream) {
      this.CurrentStream = stateStream;
      console.log(this.CurrentStream);
      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe((params) => {
      const streamID = params['id'];

      if (streamID) {
        this.loadStream(streamID);
      } else {
        this.error = 'No Article ID provided.';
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

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
