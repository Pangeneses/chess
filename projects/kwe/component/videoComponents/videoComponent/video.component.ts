import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { VideoDataService } from '../../../service/videoDataService/video.data.service';

import { environment } from '../../../environments/environment';

import { VideoExtended } from '../../../types/videoTypes/video.types';

@Component({
  selector: 'app-component-video',
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './video.component.html',
  styleUrl: './video.component.scss',
})
export class VideoComponent implements OnInit, OnDestroy {
  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/video';
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  video: VideoExtended | null = null;
  isLoading = true;
  error: string | null = null;

  // Player controls
  isPlaying = false;
  currentTime = 0;
  duration = 0;
  volume = 1;
  isMuted = false;
  isFullscreen = false;
  showControls = true;
  controlsTimeout: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private videoDataService: VideoDataService,
  ) {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state;

    if (state?.['video']) {
      this.video = state['video'] as VideoExtended;
      this.isLoading = false;
    }
  }

  ngOnInit(): void {
    if (!this.video) {
      this.route.queryParams.subscribe((params) => {
        const videoID = params['id'];
        if (videoID) {
          this.loadVideo(videoID);
        } else {
          this.error = 'No video ID provided';
          this.isLoading = false;
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.controlsTimeout) {
      clearTimeout(this.controlsTimeout);
    }
  }

  loadVideo(videoID: string): void {
    this.isLoading = true;
    this.error = null;

    this.videoDataService.getVideoByID(videoID).subscribe({
      next: (video) => {
        this.video = video;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load video:', err);
        this.error = 'Failed to load video';
        this.isLoading = false;
      },
    });
  }

  togglePlay(): void {
    if (!this.videoPlayer) return;

    const video = this.videoPlayer.nativeElement;
    if (video.paused) {
      video.play();
      this.isPlaying = true;
    } else {
      video.pause();
      this.isPlaying = false;
    }
  }

  onTimeUpdate(): void {
    if (!this.videoPlayer) return;
    const video = this.videoPlayer.nativeElement;
    this.currentTime = video.currentTime;
    this.duration = video.duration || 0;
  }

  onVideoEnded(): void {
    this.isPlaying = false;
  }

  seek(event: Event): void {
    if (!this.videoPlayer) return;
    const input = event.target as HTMLInputElement;
    const video = this.videoPlayer.nativeElement;
    video.currentTime = parseFloat(input.value);
  }

  setVolume(event: Event): void {
    if (!this.videoPlayer) return;
    const input = event.target as HTMLInputElement;
    const video = this.videoPlayer.nativeElement;
    const vol = parseFloat(input.value);
    video.volume = vol;
    this.volume = vol;
    this.isMuted = vol === 0;
  }

  toggleMute(): void {
    if (!this.videoPlayer) return;
    const video = this.videoPlayer.nativeElement;
    video.muted = !video.muted;
    this.isMuted = video.muted;
  }

  toggleFullscreen(): void {
    const container = document.querySelector('.video-player-container');
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen();
      this.isFullscreen = true;
    } else {
      document.exitFullscreen();
      this.isFullscreen = false;
    }
  }

  onMouseMove(): void {
    this.showControls = true;
    if (this.controlsTimeout) {
      clearTimeout(this.controlsTimeout);
    }
    this.controlsTimeout = setTimeout(() => {
      if (this.isPlaying) {
        this.showControls = false;
      }
    }, 3000);
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  goBack(): void {
    this.router.navigate(['/movies']);
  }
}