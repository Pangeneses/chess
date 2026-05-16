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
  ChangeDetectorRef,
  Output,
  EventEmitter,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { UserService } from 'src/app/service/user/user.service';
import { DocumentService } from 'src/app/service/document/document.service';

import { InfoComponent } from '../../source/info/info.component';
import { ImageComponent } from '../../source/image/image.component';
import { VideoComponent } from '../../source/video/video.component';

import { environment } from 'src/app/environments/environment';

import { UserExtended } from 'src/app/types/user/user.types';
import { RoleEnum } from 'src/app/types/enum/enum.types';
import { HtmlDocument, HtmlDocumentExtended } from 'src/app/types/document/document.types';

@Component({
  selector: 'app-component-listing',
  imports: [CommonModule, FormsModule, InfoComponent, ImageComponent, VideoComponent],
  templateUrl: './listing.component.html',
  styleUrl: './listing.component.scss',
})
export class ListingComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  readonly IMAGE_REPO: string = environment.endpoints.cerberus.public;

  @ViewChild(InfoComponent) infoComponent!: InfoComponent;
  @ViewChild(ImageComponent) imageComponent!: ImageComponent;
  @ViewChild(VideoComponent) videoComponent!: VideoComponent;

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

  preview: SafeHtml = '';
  html = '';
  css = '';

  isFullscreen = false;

  constructor(
    private userService: UserService,
    private documentService: DocumentService,
    private route: Router,
    private cdr: ChangeDetectorRef,
  ) {}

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

  onDelete(): void {
    this.isDelete = true;
  }

  onExit(): void {
    this.isExit = true;
  }

  update(save: boolean, draft: boolean, clear: boolean, de: boolean, exit: boolean): void {
    if (save) {
      if (!this.CurrentUser) {
        alert('No valid user; failed.');
        this.isDelete = false;
        this.isExit = false;
        return;
      }

      if (
        this.infoComponent.title() === '' ||
        this.infoComponent.info() === '' ||
        this.infoComponent.filter().category === 'Highlight' ||
        this.infoComponent.filter().subcategory === 'All'
      ) {
        alert('Add title, info, and specify categories; failed.');
        this.isDelete = false;
        this.isExit = false;
        return;
      }

      const payload: HtmlDocument = {
        userID: this.CurrentUser.ID,
        title: this.infoComponent.title(),
        info: this.infoComponent.info(),
        highlight: false,
        category: this.infoComponent.filter().category,
        subcategory: this.infoComponent.filter().subcategory,
        html: this.html,
        css: this.css,
        img: this.imageComponent.propertiesArray.map((i) => i.url),
        video: this.videoComponent.propertiesArray.map((v) => v.url),
        draft: draft,
      };

      if (!this.CurrentDoc || !this.CurrentDoc.DocumentID) {
        this.documentService.create(payload).subscribe((document) => {
          this.CurrentDoc = document;

          Object.assign(this.CurrentDoc, payload);

          this.documentService
            .patch(this.CurrentDoc.DocumentID, this.CurrentDoc)
            .subscribe((document) => {
              if (clear) {
                this.imageComponent.resetMedia();
                this.videoComponent.resetMedia();
              }
              if (exit) this.exit.emit();
            });
        });
        this.isDelete = false;
        this.isExit = false;
        this.cdr.detectChanges();
        return;
      }

      Object.assign(this.CurrentDoc, payload);

      this.documentService
        .patch(this.CurrentDoc.DocumentID, this.CurrentDoc)
        .subscribe((document) => {
          if (clear) {
            this.imageComponent.resetMedia();
            this.videoComponent.resetMedia();
          }
          if (exit) this.exit.emit();
        });
      this.isDelete = false;
      this.isExit = false;
      this.cdr.detectChanges();
      return;
    }

    if (clear && !save) {
      this.imageComponent.resetMedia();
      this.videoComponent.resetMedia();
    }

    if (de) {
      if (this.CurrentDoc) {
        this.documentService.delete(this.CurrentDoc.DocumentID).subscribe(() => {});
      }
    }

    if (exit && !save) {
      this.exit.emit();
    }

    this.isDelete = false;
    this.isExit = false;
    this.cdr.detectChanges();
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
    if(!this.CurrentDoc) return;
    this.infoComponent.selectedSubcategory = this.CurrentDoc.subcategory!;
    this.infoComponent.m_title = this.CurrentDoc.title;
    this.infoComponent.m_desc = this.CurrentDoc.info;
    this.imageComponent.loadProps(this.CurrentDoc);
    this.videoComponent.loadProps(this.CurrentDoc);
  }
}
