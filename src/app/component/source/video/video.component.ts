import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';

import { VideoService } from 'src/app/service/video/video.service';

import { environment } from 'src/app/environments/environment';

import { VideoProps } from 'src/app/types/video/video.types';
import { HtmlDocumentExtended } from 'src/app/types/document/document.types';

@Component({
  selector: 'app-component-video',
  imports: [CommonModule, FormsModule],
  templateUrl: './video.component.html',
  styleUrl: './video.component.scss',
})
export class VideoComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  readonly VIDEO_REPO: string = environment.endpoints.cerberus.public;

  @Output() video = new EventEmitter<void>();

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  @Input() maxSize = 4294967296; // 4GB

  private destroy$ = new Subject<void>();

  index = 0;
  propertiesArray: VideoProps[] = [
    { type: '', size: 0, width: 0, height: 0, aspect: 0, url: '', file: new File([], '') },
  ];

  videoURL = '';

  constructor(
    private videoService: VideoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  resetMedia(): void {
    this.index = 0;
    this.propertiesArray = [
      { type: '', size: 0, width: 0, height: 0, aspect: 0, url: '', file: new File([], '') },
    ];
    this.videoURL = '';
  }

  async loadProps(doc: HtmlDocumentExtended): Promise<void> {
    this.propertiesArray = doc.video.filter((u) => u).length
      ? await Promise.all(doc.video.filter((u) => u).map((url) => this.videoPropsFromUrl(url)))
      : [{ type: '', size: 0, width: 0, height: 0, aspect: 0, url: '', file: new File([], '') }];

    this.index = 0;
    this.videoURL = this.propertiesArray[this.index].url
      ? `${this.VIDEO_REPO}/video/${this.propertiesArray[this.index].url}`
      : '';
    this.cdr.detectChanges();
  }

  async videoPropsFromUrl(url: string): Promise<VideoProps> {
    const fullUrl = `${this.VIDEO_REPO}/video/${url}`;
    const res = await fetch(fullUrl);
    const blob = await res.blob();
    const file = new File([blob], url, { type: blob.type });

    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.onloadedmetadata = () => {
        resolve({
          type: blob.type,
          size: blob.size,
          width: video.videoWidth,
          height: video.videoHeight,
          aspect: video.videoWidth / video.videoHeight,
          url,
          file,
        });
        URL.revokeObjectURL(video.src);
      };
      video.src = URL.createObjectURL(blob);
    });
  }

  onClick(): void {
    this.fileInput.nativeElement.click();
  }

  isUploading = false;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];

    if (file.size > this.maxSize) {
      alert(`File too large — max ${this.maxSize / 1024 / 1024}MB`);
      input.value = '';
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    const videoEl = document.createElement('video');

    videoEl.onloadedmetadata = () => {
      this.videoURL = tempUrl;
      this.isUploading = true;
      this.cdr.detectChanges();

      this.videoService.upload(file, 'video').subscribe({
        next: (res) => {
          URL.revokeObjectURL(tempUrl);
          this.isUploading = false;
          this.propertiesArray[this.index] = {
            type: file.type,
            size: file.size,
            width: videoEl.videoWidth,
            height: videoEl.videoHeight,
            aspect: videoEl.videoWidth / videoEl.videoHeight,
            url: res.filename,
            file,
          };
          this.videoURL = `${this.VIDEO_REPO}/video/${res.filename}`;
          this.cdr.detectChanges();
          this.video.emit();
        },
        error: (err) => {
          URL.revokeObjectURL(tempUrl);
          this.isUploading = false;
          this.videoURL = '';
          this.cdr.detectChanges();
          console.error('upload failed', err);
        },
      });
    };

    videoEl.src = tempUrl;
    input.value = '';
  }
}
