import { Component, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-splash',
  templateUrl: './splash.component.html',
  styleUrls: ['./splash.component.scss'],
})
export class SplashComponent {

  @Output() ended = new EventEmitter<void>();

  @Input() videoFile: string | null = null;

  videoSource: string | null = null;

  @ViewChild('splashVideo') splashVideo!: ElementRef<HTMLVideoElement>;

  ngOnInit(): void {

    if (this.videoFile) { this.videoSource = this.videoFile; }

  }

  ngAfterViewInit(): void {

    if (this.splashVideo && this.videoSource) {
      
      const videoElement = this.splashVideo.nativeElement;

      videoElement.currentTime = 0;

      videoElement.muted = true;

      videoElement.play().catch(error => {        
        console.error("Play request was interrupted: ", error);
        
        setTimeout(() => {
          videoElement.play().catch((err) => {
            console.error("Retry play failed: ", err);
          });
        }, 500);

      });

    }

  }

  onVideoEnd(): void {
    const videoElement = this.splashVideo.nativeElement;

    videoElement.currentTime = videoElement.duration;

    videoElement.pause();

    this.ended.emit();
  }

}
