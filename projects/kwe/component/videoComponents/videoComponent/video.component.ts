import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { VideoService } from '../../../service/videoService/video.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-video',
  imports: [
    CommonModule, 
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
})
export class VideoComponent implements OnInit {

  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentVideo: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private videoService: VideoService,
  ) { }

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {

      const videoID = params['id'];

      if (videoID) {

        this.loadVideo(videoID);

      } else {

        this.error = 'No Video ID provided.';

        this.loading = false;

      }

    });

  }

  loadVideo(videoID: string) {

    this.loading = true;

    const videoData = this.videoService.getVideoByID(videoID);

    if (!videoData) {

      this.error = 'Video not found.';

      this.loading = false;

      return;

    }

    this.CurrentVideo = videoData;
    this.loading = false;

  }

}
