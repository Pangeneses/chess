import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  ChangeDetectorRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom, EMPTY, finalize } from 'rxjs';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../utilityComponents/titleComponent/title.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { TrackComponent } from '../trackComponent/track.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { environment } from '../../../environments/environment';

import { ArtistService } from '../../../service/artistService/artist.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';
import { CategoryEnum, CategoryFilter, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';
import {
  Album,
  TrackExtended,
  CreatorCredit,
  AlbumExtended,
} from '../../../types/albumTypes/album.types';

@Component({
  selector: 'app-component-produce',
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    CategoryComponent,
    TrackComponent,
    TitleComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './produce.component.html',
  styleUrl: './produce.component.scss',
})
export class ProduceComponent {
  readonly COVER_REPO = environment.endpoints.cerberus.public + '/cover';

  CurrentUser: UserExtended | null = null;
  CurrentArtist: ArtistExtended | null = null;

  albumTitle = '';
  albumID = '';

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

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChildren(TrackComponent) trackComponents!: QueryList<TrackComponent>;

  /* ---------------------------------------------
     Constructor / Init
  --------------------------------------------- */
  constructor(
    private router: Router,
    private artistService: ArtistService,
    private albumService: AlbumService,
    private cdr: ChangeDetectorRef,
  ) {}

  onUserChanged(user: UserExtended): void {
    this.CurrentUser = user;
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
    this.cdr.detectChanges();
    this.onNewTrack();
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
  trackIDs: number[] = [];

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
     Submit Album
  --------------------------------------------- */
  isUploading = false;
  isUploadingCover = false;
  isUploadingAlbum = false;
  isUploadingTracks = false;

  message = '';
  trackNumber = '0';
  trackOf = '0';

  coverFilename: string | null = null;

  createdAlbum: AlbumExtended | null = null;

  createdTracks: TrackExtended[] | null = null;

  async submitAlbum(): Promise<void> {
    this.isUploading = true;

    this.coverFilename = null;
    this.createdAlbum = null;
    this.createdTracks = [];

    try {
      this.coverFilename = await this.uploadCover();

      if (!this.coverFilename) {
        throw new Error('Failed to upload cover.');
      }

      this.createdAlbum = await this.uploadAlbum();

      if (!this.createdAlbum) {
        throw new Error('Failed to create album.');
      }

      this.createdTracks = await this.uploadTracks();

      if (!this.createdTracks) {
        throw new Error('Failed to upload tracks.');
      }

      alert('Album uploaded successfully!');
      this.router.navigate(['/collection']);
    } catch (err) {
      alert(`❌ Album submission failed: ${err}`);
      console.error('❌ Album submission failed:', err);

      try {
        this.rollback();
      } catch (err) {
        alert(`❌ Rollback failed: ${err}`);
        console.error('❌ Rollback failed:', err);
      }

      alert('Album upload failed. All changes have been rolled back.');
    } finally {
      this.isUploading = false;

      this.isUploading = false;
      this.isUploadingCover = false;
      this.isUploadingAlbum = false;
      this.isUploadingTracks = false;

      this.message = '';
      this.trackNumber = '0';
      this.trackOf = '0';

      this.coverFilename = null;

      this.createdAlbum = null;

      this.createdTracks = null;
    }
  }

  private async uploadCover(): Promise<string | null> {
    this.isUploadingCover = true;

    if (!this.coverFile) {
      this.message = 'Cannot create cover: missing cover file.';
      await this.waitForContinue();
      this.isUploadingCover = false;
      return null;
    }

    const form = new FormData();
    form.append('file', this.coverFile);

    this.coverFilename = (await firstValueFrom(this.albumService.uploadAlbumCover(form))).filename;

    if (!this.coverFilename) {
      this.message = 'Cover creation failed.';
      await this.waitForContinue();
      this.isUploadingCover = false;
      return null;
    } else {
      this.message = 'Cover creation succeeded.';
      await this.waitForContinue();
      this.isUploadingCover = false;
      return this.coverFilename;
    }
  }

  private async uploadAlbum(): Promise<AlbumExtended | null> {
    this.isUploadingAlbum = true;

    if (!this.albumTitle) {
      this.message = 'Cannot submit album: missing title.';
      await this.waitForContinue();
      this.isUploadingAlbum = false;
      return null;
    }

    if (!this.CurrentUser) {
      this.message = 'Cannot submit album: missing user.';
      await this.waitForContinue();
      this.isUploadingAlbum = false;
      return null;
    }

    if (!this.coverFilename) {
      this.message = 'Cannot submit album: missing cover.';
      await this.waitForContinue();
      this.isUploadingAlbum = false;
      return null;
    }

    const albumData: Album = {
      AlbumUserID: this.CurrentUser.ID,
      AlbumCover: this.coverFilename,
      AlbumTitle: this.albumTitle,
      AlbumCredits: this.credits,
      AlbumCategory: this.categoryFilter,
      AlbumHashtags: this.parseHashtags(this.hashtagInput),
      AlbumDate: this.today.toISOString(),
      AlbumVisibility: true,
    };

    this.createdAlbum = await firstValueFrom(this.albumService.createAlbum(albumData));

    if (this.createdAlbum) {
      this.message = 'Album creation failed.';
      await this.waitForContinue();
      this.isUploadingAlbum = false;
      return null;
    } else {
      this.message = 'Album creation succeeded.';
      await this.waitForContinue();
      this.isUploadingAlbum = false;
      return this.createdAlbum;
    }
  }

  private async uploadTracks(): Promise<TrackExtended[] | null> {
    this.isUploadingTracks = true;

    const trackComps = this.trackComponents?.toArray() ?? [];

    if (trackComps.length === 0) {
      this.message = 'Please add at least one track.';
      await this.waitForContinue();
      this.isUploadingTracks = false;
      return null;
    }

    for (const comp of trackComps) {
      if (comp.isFailed) {
        this.message = 'Make sure all tracks are clear (no red flags).';
        await this.waitForContinue();
        this.isUploadingTracks = false;
        return null;
      }

      if (!comp.hasFile()) {
        this.message = `Track ${comp.trackNumber} is missing a file.`;
        await this.waitForContinue();
        this.isUploadingTracks = false;
        return null;
      }
    }

    for (let i = 0; i < trackComps.length; i++) {
      const comp = trackComps[i];

      if (!this.createdAlbum) {
        this.message = 'Cannot submit track: missing album.';
        await this.waitForContinue();
        this.isUploadingTracks = false;
        return null;
      }

      if (!this.CurrentUser) {
        this.message = 'Cannot submit track: missing user.';
        await this.waitForContinue();
        this.isUploadingTracks = false;
        return null;
      }

      comp.albumID = this.createdAlbum.AlbumID;
      comp.userID = this.CurrentUser.ID;

      let timedout = false;
      const track = await Promise.race<TrackExtended>([
        comp.uploadTrack(),
        new Promise<TrackExtended>((_, reject) =>
          setTimeout(() => {
            timedout = true;
          }, 300000),
        ),
      ]);

      this.createdTracks = [];
      if (timedout) {
        this.message = 'Track submission failed: timed out.';
        await this.waitForContinue();
        this.isUploadingTracks = false;
        return null;
      } else {
        this.createdTracks.push(track);
        this.message = `Track ${i} submission succeeded: timed out.`;
        await this.waitForContinue();
      }
    }

    this.message = 'Tracks uploaded successfuly.';
    await this.waitForContinue();

    this.isUploadingTracks = false;

    return this.createdTracks;
  }

  isRollback = false;
  isRollbackTracks = false;
  isRollbackAlbum = false;
  isRollbackCover = false;

  private async rollback() {
    if (this.createdTracks) {
      this.isRollbackTracks = true;

      if (this.createdTracks.length > 0) {
        const trackComps = this.trackComponents?.toArray() ?? [];

        if (trackComps.length > 0) {
          for (let i = trackComps.length - 1; i <= 0; i--) {
            try {
              if (trackComps[i]) {
                await trackComps[i].deleteTrack();
                this.message = `Track ${i} deletion succeeded.`;
                await this.waitForContinue();
              }
            } catch (deleteErr) {
              this.message = `Track ${i} deletion failed.`;
              await this.waitForContinue();
              this.isRollbackTracks = false;
              throw new Error(`⚠️ Failed to rollback track ${deleteErr}:`);
            }
          }
        }
      }
    }

    if (this.createdAlbum) {
      this.isUploadingAlbum = true;

      try {
        await firstValueFrom(this.albumService.deleteAlbum(this.createdAlbum.AlbumID));
        this.message = `Album deletion succeeded.`;
        await this.waitForContinue();
        this.isUploadingAlbum = false;
      } catch (deleteErr) {
        this.message = `Album deletion failed.`;
        await this.waitForContinue();
        this.isUploadingAlbum = false;
        throw new Error(`⚠️ Failed to rollback album ${deleteErr}:`);
      }
    }

    if (this.coverFilename) {
      this.isUploadingCover = true;

      try {
        await firstValueFrom(this.albumService.deleteAlbumCover(this.coverFilename));
        this.message = `Cover deletion succeeded.`;
        await this.waitForContinue();
        this.isUploadingCover = false;
      } catch (deleteErr) {
        this.message = `Cover deletion failed.`;
        await this.waitForContinue();
        this.isUploadingCover = false;
        throw new Error(`⚠️ Failed to rollback cover ${deleteErr}:`);
      }
    }

    this.message = `Rollback succeeded.`;
    await this.waitForContinue();
  }

  private continueResolver: (() => void) | null = null;

  waitForContinue(): Promise<void> {
    return new Promise((resolve) => {
      this.continueResolver = resolve;
    });
  }

  onContinue(): void {
    console.log('in');//
    if (this.continueResolver) {
      this.continueResolver();
      this.continueResolver = null;
    }
  }
}
