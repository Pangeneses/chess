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

import { ImageService } from 'src/app/service/image/image.service';

import { environment } from 'src/app/environments/environment';

import { ImageProps } from 'src/app/types/image/image.types';
import { HtmlDocumentExtended } from 'src/app/types/document/document.types';

@Component({
  selector: 'app-component-image-preview',
  imports: [CommonModule, FormsModule],
  templateUrl: './image.preview.component.html',
  styleUrl: './image.preview.component.scss',
})
export class ImagePreviewComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  readonly IMAGE_REPO: string = environment.endpoints.cerberus.public;

  @Output() image = new EventEmitter<void>();

  @Input() maxSize = 33554432; // 32MB

  private destroy$ = new Subject<void>();

  index = 0;
  propertiesArray: ImageProps[] = [
    { type: '', size: 0, width: 0, height: 0, aspect: 0, url: '', file: new File([], '') },
  ];

  imgURL = this.IMAGE_REPO + '/click.webp';

  constructor(
    private imageService: ImageService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  resetMedia(): void {
    this.index = 0;
    this.propertiesArray = [
      { type: '', size: 0, width: 0, height: 0, aspect: 0, url: '', file: new File([], '') },
    ];
    this.imgURL = this.IMAGE_REPO + '/click.webp';
  }

  async loadProps(doc: HtmlDocumentExtended): Promise<void> {
    this.propertiesArray = doc.img.filter((u) => u).length
      ? await Promise.all(doc.img.filter((u) => u).map((url) => this.imgPropsFromUrl(url)))
      : [{ type: '', size: 0, width: 0, height: 0, aspect: 0, url: '', file: new File([], '') }];

    this.index = 0;
    this.imgURL = this.propertiesArray[this.index].url
      ? `${this.IMAGE_REPO}/image/${this.propertiesArray[this.index].url}`
      : this.IMAGE_REPO + '/click.webp';
    this.cdr.detectChanges();
  }

  async imgPropsFromUrl(url: string): Promise<ImageProps> {
    const fullUrl = `${this.IMAGE_REPO}/image/${url}`;
    const res = await fetch(fullUrl);
    const blob = await res.blob();
    const file = new File([blob], url, { type: blob.type });

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          type: blob.type,
          size: blob.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
          aspect: img.naturalWidth / img.naturalHeight,
          url,
          file,
        });
        URL.revokeObjectURL(img.src);
      };
      img.src = URL.createObjectURL(blob);
    });
  }

  onPrev(): void {
    if (this.index === 0) return;
    this.index -= 1;
    this.imgURL = this.propertiesArray[this.index].url
      ? `${this.IMAGE_REPO}/image/${this.propertiesArray[this.index].url}`
      : this.IMAGE_REPO + '/click.webp';
  }

  onNext(): void {
    if (this.index === this.propertiesArray.length - 1) return;
    this.index += 1;
    this.imgURL = this.propertiesArray[this.index].url
      ? `${this.IMAGE_REPO}/image/${this.propertiesArray[this.index].url}`
      : this.IMAGE_REPO + '/click.webp';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
