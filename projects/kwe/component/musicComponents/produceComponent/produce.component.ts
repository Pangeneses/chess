import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { TrackComponent } from '../../../component/musicComponents/trackComponent/track.component';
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
import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum,
} from '../../../types/mediaTypes/media.types';
import { TrackExtended } from '../../../types/trackTypes/track.types';

@Component({
  selector: 'app-component-produce',
  imports: [
    CommonModule,
    CategoryComponent,
    TrackComponent,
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
  readonly COVER_REPO = environment.endpoints.cerberus.public + '/cover';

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

  onCategoryChanged(filter: CategoryFilter): void {
    this.categoryFilter = filter;
  }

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
     Cover
  --------------------------------------------- */
  coverFile: File | null = null;
  coverURL = this.COVER_REPO + '/camera.webp';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.coverFile = input.files[0];

      const reader = new FileReader();
      reader.onload = () => (this.coverURL = reader.result as string);
      reader.readAsDataURL(this.coverFile);
    }
  }

  /*----------------------------------------------
     Credits
  --------------------------------------------- */
  credits: { _id: number; title: string; credit: string }[] = [{ _id: 0, title: '', credit: '' }];

  trackCreditsFN(_: number, credits: { _id: number; title: string; credit: string }): number {
    return credits._id;
  }

  onNewCredit(): void {
    const nextId = this.credits.length;
    this.credits.push({ _id: nextId, title: '', credit: '' });
  }

  /*----------------------------------------------
     Tracks
  --------------------------------------------- */
  tracks: TrackExtended[] = [
    {
      TrackID: '0',
      TrackNumber: 0,
      TrackUserID: '',
      TrackAlbumID: '',
      TrackTitle: '',
      TrackContainer: {
        video: {
          vcodec: VideoCodecEnum.Unspecified,
          bitrate: BitRate.Unspecified,
          width: 0,
          height: 0,
          fps: 0,
        },
        audio: {
          acodec: AudioCodecEnum.Unspecified,
          samplerate: SampleRate.Unspecified,
          bitDepth: BitDepth.Unspecified,
          channels: 0,
        },
        duration: 0,
        container: ContainerEnum.Unspecified,
      },
      TrackFilename: '',
      TrackDate: '',
    },
  ];

  trackTrackFN(_: number, track: TrackExtended): number {
    return track.TrackNumber;
  }

  onNewTrack(): void {
    const nextId = this.tracks.length;
    this.tracks.push(    {
      TrackID: '',
      TrackNumber: nextId,
      TrackUserID: '',
      TrackAlbumID: '',
      TrackTitle: '',
      TrackContainer: {
        video: {
          vcodec: VideoCodecEnum.Unspecified,
          bitrate: BitRate.Unspecified,
          width: 0,
          height: 0,
          fps: 0,
        },
        audio: {
          acodec: AudioCodecEnum.Unspecified,
          samplerate: SampleRate.Unspecified,
          bitDepth: BitDepth.Unspecified,
          channels: 0,
        },
        duration: 0,
        container: ContainerEnum.Unspecified,
      },
      TrackFilename: '',
      TrackDate: '',
    });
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

    if (!this.coverFile) {
      alert('Please select an album file to upload.');
      return;
    }

    const fileFormData = new FormData();
    fileFormData.append('file', this.coverFile);

    this.albumService.uploadAlbumFile(fileFormData).subscribe({
      next: (uploadResponse) => {
        console.log('File uploaded:', uploadResponse);

        const albumData = {
          AlbumUserID: this.CurrentUser!.ID,
          AlbumBandName: this.CurrentUser!.Username,
          AlbumTitle: this.albumTitle,
          AlbumCredits: [this.richTextContent],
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
