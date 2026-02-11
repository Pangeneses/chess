import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import {
  RoleEnum,
  CategoryFilter,
  CategoryEnum,
  UnspecifiedEnum,
} from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-produce',
  imports: [
    CommonModule,
    CategoryComponent,
    DocumentComponent,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
    FormsModule,
  ],
  templateUrl: './produce.component.html',
  styleUrl: './produce.component.scss',
})
export class ProduceComponent implements OnInit {
  readonly ALBUM_REPO = environment.endpoints.cerberus.public + '/album';

  CurrentUser: UserExtended | null = null;
  userRole: RoleEnum = RoleEnum.Unauthorized;

  richTextContent = '';
  albumTitle = '';

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Unspecified,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  hashtagInput = '';

  today = new Date();

  albumFile: File | null = null;
  albumURL = this.ALBUM_REPO + '/ReDS.mp4';

  @ViewChild('albumPlayer') albumPlayer!: ElementRef<HTMLVideoElement>;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  constructor(
    private router: Router,
    private userService: UserService,
    private albumService: AlbumService,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (!this.CurrentUser) {
        this.router.navigate(['/']);
        return;
      }

      this.userRole = this.CurrentUser.Role || RoleEnum.Unauthorized;
    });
  }

  /* ---------------------------------------------
     Category
  --------------------------------------------- */
  onCategoryChanged(filter: CategoryFilter): void {
    this.categoryFilter = filter;
  }

  /* ---------------------------------------------
     Hashtags
  --------------------------------------------- */
  onHashtagInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const cleaned = raw.replace(/[^#a-zA-Z0-9 ]/g, '');

    this.hashtagInput = cleaned
      .split(/\s+/)
      .filter(Boolean)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .join(' ');
  }

  onHashtagKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      const val = this.hashtagInput;
      const cursor = (event.target as HTMLInputElement).selectionStart ?? val.length;

      if (cursor >= 2 && val[cursor - 2] === ' ' && val[cursor - 1] === '#') {
        event.preventDefault();
        this.hashtagInput = val.slice(0, cursor - 2) + val.slice(cursor);
      }
    }
  }

  parseHashtags(raw: string): string[] {
    if (!raw) return [];

    return raw
      .split(/[\s,]+/)
      .map((tag) => tag.trim())
      .filter((tag) => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);
  }

  /* ---------------------------------------------
     File Upload
  --------------------------------------------- */
  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const albumElement = this.albumPlayer.nativeElement;

    if (!document.fullscreenElement) {
      albumElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.albumFile = input.files[0];

      const reader = new FileReader();
      reader.onload = () => (this.albumURL = reader.result as string);
      reader.readAsDataURL(this.albumFile);
    }
  }

  /* ---------------------------------------------
     Submit Album
  --------------------------------------------- */
  submitAlbum(): void {
    if (!this.albumTitle || !this.richTextContent) {
      alert('Title and content are required.');
      return;
    }

    if (!this.CurrentUser) {
      alert('Cannot submit album: missing user.');
      return;
    }

    if (!this.albumFile) {
      alert('Please select an album file to upload.');
      return;
    }

    const fileFormData = new FormData();
    fileFormData.append('file', this.albumFile);

    this.albumService.uploadAlbumFile(fileFormData).subscribe({
      next: (uploadResponse) => {
        console.log('File uploaded:', uploadResponse);

        /* ---------------------------------------------
           FIXED: Album creation payload
           Matches backend + AlbumService.normalize
        --------------------------------------------- */
        const albumData = {
          AlbumUserID: this.CurrentUser!.ID,
          AlbumBandName: this.CurrentUser!.Username,
          AlbumTitle: this.albumTitle,
          AlbumInfo: [this.richTextContent],
          AlbumCover: uploadResponse.filename,
          AlbumTracks: [],
          AlbumDate: this.today.toISOString(),
          AlbumCategory: {
            category: this.categoryFilter.category,
            subcategory: this.categoryFilter.subcategory,
          },
          AlbumHashtags: this.parseHashtags(this.hashtagInput),
          AlbumVisibility: true,
        };

        this.albumService.newAlbum(albumData).subscribe({
          next: () => {
            alert('Album uploaded!');
            this.router.navigate(['/repository']);
          },
          error: (err) => {
            console.error('Metadata creation error', err);
            alert('Failed to save album metadata');
          },
        });
      },
      error: (err) => {
        console.error('File upload error', err);
        alert('Failed to upload album file');
      },
    });
  }
}
