import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../utilityComponents/titleComponent/title.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { VideoService } from '../../../service/videoService/video.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-video',
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    TitleComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
})
export class VideoComponent implements OnInit {
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/video';

  CurrentVideo: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private videoService: VideoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const navigation = this.router.currentNavigation();
    const stateVideo = navigation?.extras?.state?.['video'] || history.state?.video;

    if (stateVideo) {
      this.CurrentVideo = stateVideo;
      this.loading = false;
      return;
    }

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

    this.videoService.getVideoByID(videoID).subscribe({
      next: (videoData) => {
        if (!videoData) {
          this.error = 'Video not found.';
          this.loading = false;
          return;
        }

        this.CurrentVideo = videoData;
        this.loading = false;

        console.log(this.CurrentVideo);

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading video:', err);
        this.error = 'Failed to load video.';
        this.loading = false;
      },
    });
  }

  async newLink() {
    const baseUrl = window.location.origin;

    const payload = `${'video'}|${this.CurrentVideo.VideoID}`;
    const shareToken = btoa(payload);

    const shareUrl = `${baseUrl}/gate/${shareToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Share link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
