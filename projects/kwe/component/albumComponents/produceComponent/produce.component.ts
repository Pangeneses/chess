import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  ChangeDetectorRef,
  NgZone,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom, Subject } from 'rxjs';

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

type UploadPhase =
  | 'idle'
  | 'cover'
  | 'album'
  | 'tracks'
  | 'rollback-tracks'
  | 'rollback-album'
  | 'rollback-cover';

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
    private ngZone: NgZone,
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
  phase: UploadPhase = 'idle';

  private continue$ = new Subject<void>();

  onContinue(): void {
    this.continue$.next();
  }

  private nextContinue(): Promise<void> {
    this.continue$ = new Subject<void>();
    return firstValueFrom(this.continue$);
  }

  isUploading = false;
  isRollback = false;

  message = '';
  trackNumber = '0';
  trackOf = '0';

  coverFilename: string | null = null;

  createdAlbum: AlbumExtended | null = null;

  createdTracks: TrackExtended[] | null = null;

  async submitAlbum(): Promise<void> {
    this.coverFilename = null;
    this.createdAlbum = null;
    this.createdTracks = [];

    if (this.isUploading) return;
    this.isUploading = true;

    try {
      this.phase = 'cover';

      const cover = await this.uploadCover();
      this.coverFilename = cover.ret;
      this.message = cover.msg;

      await this.nextContinue();
      if (!this.coverFilename) {
        this.isUploading = false;
        throw new Error('Cover creation failed.');
      }

      this.phase = 'album';

      const album = await this.uploadAlbum();
      this.createdAlbum = album.ret;
      this.message = album.msg;

      console.log(this.createdAlbum);

      await this.nextContinue();
      if (!this.createdAlbum) {
        this.isUploading = false;
        throw new Error('Album creation failed.');
      }

      this.phase = 'tracks';

      const tracks = await this.uploadTracks();
      this.createdTracks = tracks.ret;
      this.message = tracks.msg;

      await this.nextContinue();
      if (!this.createdTracks) {
        this.isUploading = false;
        throw new Error('Tracks creation failed.');
      }

      alert('Album uploaded successfully!');
      this.router.navigate(['/collection']);
    } catch (err) {
      alert(`❌ Album submission failed: ${err}`);
      console.error('❌ Album submission failed:', err);

      this.isRollback = true;
      try {
        this.rollback();
      } catch (err) {
        alert(`❌ Rollback failed: ${err}`);
        console.error('❌ Rollback failed:', err);
      }
      this.isRollback = false;

      alert('Album upload failed. All changes have been rolled back.');
    } finally {
      this.isUploading = false;
      this.isRollback = false;

      this.phase = 'idle';

      this.message = '';
      this.trackNumber = '0';
      this.trackOf = '0';

      this.coverFilename = null;
      this.createdAlbum = null;
      this.createdTracks = null;
    }
  }

  private async uploadCover(): Promise<{ ret: string | null; msg: string }> {
    if (!this.coverFile) {
      return { ret: null, msg: 'Cannot create cover: missing cover file.' };
    }

    const form = new FormData();
    form.append('file', this.coverFile);

    this.coverFilename = (await firstValueFrom(this.albumService.uploadAlbumCover(form))).filename;

    if (!this.coverFilename) {
      return { ret: null, msg: 'Cover creation failed.' };
    } else {
      return { ret: this.coverFilename, msg: 'Cover creation succeeded.' };
    }
  }

  private async uploadAlbum(): Promise<{ ret: AlbumExtended | null; msg: string }> {
    if (!this.albumTitle) {
      return { ret: null, msg: 'Cannot submit album: missing title.' };
    }

    if (!this.CurrentUser) {
      return { ret: null, msg: 'Cannot submit album: missing user.' };
    }

    if (!this.coverFilename) {
      return { ret: null, msg: 'Cannot submit album: missing cover.' };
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

    if (!this.createdAlbum) {
      return { ret: null, msg: 'Album creation failed.' };
    } else {
      return { ret: this.createdAlbum, msg: 'Album creation succeeded.' };
    }
  }

  private async uploadTracks(): Promise<{ ret: TrackExtended[] | null; msg: string }> {
    const trackComps = this.trackComponents?.toArray() ?? [];

    if (trackComps.length === 0) {
      return { ret: null, msg: 'Please add at least one track.' };
    }

    for (const comp of trackComps) {
      if (comp.isFailed) {
        return { ret: null, msg: 'Make sure all tracks are clear (no red flags).' };
      }

      if (!comp.hasFile()) {
        return { ret: null, msg: `Track ${comp.trackNumber} is missing a file.` };
      }
    }

    this.createdTracks = [];

    this.trackOf = trackComps.length.toString();
    for (let i = 0; i < trackComps.length; i++) {
      this.trackNumber = (i + 1).toString();

      const comp = trackComps[i];

      if (!this.createdAlbum) {
        return { ret: null, msg: 'Cannot submit track: missing album.' };
      }

      if (!this.CurrentUser) {
        return { ret: null, msg: 'Cannot submit track: missing user.' };
      }

      comp.albumID = this.createdAlbum.AlbumID;
      comp.userID = this.CurrentUser.ID;

      let timedout = false;
      try {
        const track = await Promise.race<TrackExtended>([
          comp.uploadTrack(),
          new Promise<TrackExtended>((_, reject) =>
            setTimeout(() => {
              timedout = true;
              reject(new Error('timeout'));
            }, 300000),
          ),
        ]);
        this.createdTracks.push(track);
      } catch (err) {
        return { ret: null, msg: timedout ? 'Track timed out.' : `Track failed: ${err}` };
      }
    }

    return { ret: this.createdTracks, msg: 'Tracks uploaded successfully.' };
  }

  private async rollback() {
    if (this.createdTracks && this.createdTracks.length > 0) {
      this.phase = 'rollback-tracks';

      const trackComps = this.trackComponents?.toArray() ?? [];

      for (let i = trackComps.length - 1; i >= 0; i--) {
        try {
          if (trackComps[i]) {
            await trackComps[i].deleteTrack();
            this.message = `Track ${i} deletion succeeded.`;
            await this.nextContinue();
          }
        } catch (deleteErr) {
          this.message = `Track ${i} deletion failed.`;
          await this.nextContinue();
          throw new Error(`⚠️ Failed to rollback track ${deleteErr}:`);
        }
      }
    }

    if (this.createdAlbum) {
      this.phase = 'rollback-album';
      try {
        await firstValueFrom(this.albumService.deleteAlbum(this.createdAlbum.AlbumID));
        this.message = 'Album deletion succeeded.';
        await this.nextContinue();
      } catch (deleteErr) {
        this.message = 'Album deletion failed.';
        await this.nextContinue();
        throw new Error(`⚠️ Failed to rollback album ${deleteErr}:`);
      }
    }

    if (this.coverFilename) {
      this.phase = 'rollback-cover';
      try {
        await firstValueFrom(this.albumService.deleteAlbumCover(this.coverFilename));
        this.message = 'Cover deletion succeeded.';
        await this.nextContinue();
      } catch (deleteErr) {
        this.message = 'Cover deletion failed.';
        await this.nextContinue();
        throw new Error(`⚠️ Failed to rollback cover ${deleteErr}:`);
      }
    }

    this.message = 'Rollback succeeded.';
    await this.nextContinue();
  }
}
