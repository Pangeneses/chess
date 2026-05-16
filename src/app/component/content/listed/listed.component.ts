import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  Input,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { UserService } from 'src/app/service/user/user.service';

import { InfoPreviewComponent } from '../../source/infoPreview/info.preview.component';
import { ImagePreviewComponent } from '../../source/imagePreview/image.preview.component';
import { VideoPreviewComponent } from '../../source/videoPreview/video.preview.component';

import { environment } from 'src/app/environments/environment';

import { UserExtended } from 'src/app/types/user/user.types';
import { RoleEnum } from 'src/app/types/enum/enum.types';
import { HtmlDocumentExtended } from 'src/app/types/document/document.types';

@Component({
  selector: 'app-component-listed',
  imports: [
    CommonModule,
    FormsModule,
    InfoPreviewComponent,
    ImagePreviewComponent,
    VideoPreviewComponent,
  ],
  templateUrl: './listed.component.html',
  styleUrl: './listed.component.scss',
})
export class ListedComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  readonly IMAGE_REPO: string = environment.endpoints.cerberus.public;

  @ViewChild(InfoPreviewComponent) infoPreviewComponent!: InfoPreviewComponent;
  @ViewChild(ImagePreviewComponent) imagePreviewComponent!: ImagePreviewComponent;
  @ViewChild(VideoPreviewComponent) videoPreviewComponent!: VideoPreviewComponent;

  @Input() CurrentUser: UserExtended | null = null;
  @Input() CurrentDoc: HtmlDocumentExtended | null = null;

  @Output() exit = new EventEmitter<void>();

  private destroy$ = new Subject<void>();

  RoleEnum = RoleEnum;

  platform: string = '';

  userRole = RoleEnum.Guest;

  isHTML = true;
  isCSS = false;
  isPreview = false;
  isDelete = false;
  isExit = false;

  isImage = true;
  isVideo = false;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userService.currentUser$.pipe(takeUntil(this.destroy$)).subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser) {
        this.userRole = this.CurrentUser.Role;
      }
    });
  }

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onExit(): void {
    this.exit.emit();
  }

  onImage(): void {
    this.isImage = true;
    this.isVideo = false;
  }

  onVideo(): void {
    this.isImage = false;
    this.isVideo = true;
  }

  buildPage(): void {
    if (!this.CurrentDoc) return;
    this.infoPreviewComponent.selectedSubcategory = this.CurrentDoc.subcategory!;
    this.infoPreviewComponent.m_title = this.CurrentDoc.title;
    this.infoPreviewComponent.m_desc = this.CurrentDoc.info;
    this.imagePreviewComponent.loadProps(this.CurrentDoc);
    this.videoPreviewComponent.loadProps(this.CurrentDoc);
  }
}
