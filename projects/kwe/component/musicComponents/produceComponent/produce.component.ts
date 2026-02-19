import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, ViewChildren, QueryList, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { TrackComponent } from '../trackComponent/track.component';

import { environment } from '../../../environments/environment';

import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';
import { CategoryEnum, CategoryFilter, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';
import { Album, Track, CreatorCredit } from '../../../types/albumTypes/album.types';

@Component({
  selector: 'app-component-produce-album',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    FooterComponent,
    CategoryComponent,
    TrackComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './produce.component.html',
  styleUrl: './produce.component.scss',
})
export class ProduceComponent implements OnInit {
  readonly COVER_REPO = environment.endpoints.cerberus.public + '/cover';

  CurrentUser: UserExtended | null = null;
  CurrentArtist: ArtistExtended | null = null;

  albumTitle = '';
  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Music,
    subcategory: UnspecifiedEnum.Unspecified,
  };
  hashtagInput = '';
  today = new Date();

  /* ---------------------------------------------
     Cover
  --------------------------------------------- */
  coverFile: File | null = null;
  coverURL = this.COVER_REPO + '/camera.webp';
  coverFilename = '';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChildren(TrackComponent) trackComponents!: QueryList<TrackComponent>;

  /* ---------------------------------------------
     Constructor / Init
  --------------------------------------------- */
  constructor(
    private router: Router,
    private userService: UserService,
    private artistService: ArtistService,
    private albumService: AlbumService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (!this.CurrentUser) {
        this.router.navigate(['/']);
        return;
      }

      this.artistService.getArtistByUserID(this.CurrentUser.ID).subscribe({
        next: (artist) => {
          if (!artist) {
            console.log('No artist exists yet for this user.');
            return;
          }

          this.CurrentArtist = artist;
        },
        error: (err) => console.error('Failed to load artist:', err),
      });
    });
  }

  /* ---------------------------------------------
     Cover selection
  --------------------------------------------- */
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

  /* ---------------------------------------------
     Credits
  --------------------------------------------- */
  credits: CreatorCredit[] = [{ _id: 0, title: '', credit: '' }];

  trackCreditsFN(_: number, credit: CreatorCredit): number {
    return credit._id;
  }

  onNewCredit(): void {
    const nextId = this.credits.length;
    this.credits.push({ _id: nextId, title: '', credit: '' });
  }

  /* ---------------------------------------------
     Tracks
  --------------------------------------------- */
  trackIDs: number[] = [0];

  trackTrackFN(_: number, trackID: number): number {
    return trackID;
  }

  onNewTrack(): void {
    const nextId = this.trackIDs.length;
    this.trackIDs.push(nextId);
  }

  /* ---------------------------------------------
     Hashtags / Category
  --------------------------------------------- */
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
     Upload cover
  --------------------------------------------- */
  private async uploadCover(): Promise<string> {
    if (!this.coverFile) {
      throw new Error('No cover file selected');
    }

    const form = new FormData();
    form.append('file', this.coverFile);

    const res = await firstValueFrom(this.albumService.uploadAlbumCover(form));
    this.coverFilename = res.filename;
    return res.filename;
  }

  /* ---------------------------------------------
     Submit Album
  --------------------------------------------- */
  async submitAlbum(): Promise<void> {
    if (!this.albumTitle) {
      alert('Title is required.');
      return;
    }

    if (!this.CurrentUser) {
      alert('Cannot submit album: missing user.');
      return;
    }

    if (!this.coverFile) {
      alert('Please select an album cover file to upload.');
      return;
    }

    try {
      const uploadedTracks: Track[] = [];
      const trackComps = this.trackComponents?.toArray() ?? [];

      this.trackComponents.notifyOnChanges();

      console.log(trackComps[0].isFailed);

      for (const comp of trackComps) {
        if (comp.isFailed) {
          alert('Make sure all tracks are clear (no red flags).');
          return;
        }
      }

      console.log('here');

      for (const comp of trackComps) {
        const track = await Promise.race<Track>([
          comp.uploadTrack(),
          new Promise<Track>((_, reject) =>
            setTimeout(() => reject('Track upload timeout'), 300000),
          ),
        ]);

        if (track) {
          uploadedTracks.push(track);
        }
      }

      await this.uploadCover();

      const albumData: Album = {
        AlbumUserID: this.CurrentUser.ID,
        AlbumCover: this.coverFilename,
        AlbumTitle: this.albumTitle,
        AlbumCredits: this.credits,
        AlbumTracks: uploadedTracks,
        AlbumCategory: this.categoryFilter,
        AlbumHashtags: this.parseHashtags(this.hashtagInput),
        AlbumDate: this.today.toISOString(),
        AlbumVisibility: true,
      };

      console.log(uploadedTracks);
      console.log(albumData);

      await firstValueFrom(this.albumService.newAlbum(albumData));

      alert('Album uploaded!');
      this.router.navigate(['/repository']);
    } catch (err) {
      console.error('Album submission failed:', err);
      alert('Album upload failed. Server will handle any necessary media rollback.');
    }
  }

  /* ---------------------------------------------
     Title helpers
  --------------------------------------------- */
  preventEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
    }
  }

  onTitleBlur(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    el.scrollTop = 0;
    el.scrollLeft = 0;
  }
}
