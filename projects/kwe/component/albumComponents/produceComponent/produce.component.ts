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
import { firstValueFrom } from 'rxjs';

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
import { Album, TrackExtended, CreatorCredit } from '../../../types/albumTypes/album.types';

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
  albumID = ''; // Generated after album creation
  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Music,
    subcategory: UnspecifiedEnum.Unspecified,
  };
  hashtagInput = '';
  today = new Date();

  // Upload state
  isUploading = false;
  uploadProgress = 0;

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

    console.log('📤 Uploading cover...');
    const form = new FormData();
    form.append('file', this.coverFile);

    const res = await firstValueFrom(this.albumService.uploadAlbumCover(form));
    this.coverFilename = res.filename;

    console.log(`✅ Cover uploaded: ${this.coverFilename}`);
    return this.coverFilename;
  }

  /* ---------------------------------------------
     Submit Album (NEW WORKFLOW)
  --------------------------------------------- */
  async submitAlbum(): Promise<void> {
    console.log('\n========== ALBUM SUBMISSION START ==========');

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

    const trackComps = this.trackComponents?.toArray() ?? [];

    if (trackComps.length === 0) {
      alert('Please add at least one track.');
      return;
    }

    // Validate all tracks first
    for (const comp of trackComps) {
      if (comp.isFailed) {
        alert('Make sure all tracks are clear (no red flags).');
        return;
      }

      if (!comp.hasFile()) {
        alert(`Track ${comp.trackNumber} is missing a file.`);
        return;
      }
    }

    this.isUploading = true;
    let createdAlbumID: string | null = null;
    const uploadedTracks: TrackExtended[] = [];

    try {
      // Step 1: Upload cover
      console.log('Step 1: Upload cover');
      const coverFilename = await this.uploadCover();

      // Step 2: Create album (without tracks)
      console.log('Step 2: Create album');
      const albumData: Album = {
        AlbumUserID: this.CurrentUser.ID,
        AlbumCover: coverFilename,
        AlbumTitle: this.albumTitle,
        AlbumCredits: this.credits,
        AlbumCategory: this.categoryFilter,
        AlbumHashtags: this.parseHashtags(this.hashtagInput),
        AlbumDate: this.today.toISOString(),
        AlbumVisibility: true,
      };

      const albumResponse = await firstValueFrom(this.albumService.createAlbum(albumData));
      createdAlbumID = albumResponse.AlbumID;
      this.albumID = createdAlbumID;

      console.log(`✅ Album created with ID: ${createdAlbumID}`);

      // Step 3: Upload tracks one by one
      console.log('Step 3: Upload tracks');
      for (let i = 0; i < trackComps.length; i++) {
        const comp = trackComps[i];

        console.log(`Uploading track ${i + 1}/${trackComps.length}...`);
        this.uploadProgress = Math.round(((i + 1) / trackComps.length) * 100);

        // Set albumID on track component before upload
        comp.albumID = createdAlbumID;
        comp.userID = this.CurrentUser.ID;

        const track = await Promise.race<TrackExtended>([
          comp.uploadTrack(),
          new Promise<TrackExtended>((_, reject) =>
            setTimeout(() => reject(new Error('Track upload timeout')), 300000),
          ),
        ]);

        uploadedTracks.push(track);
        console.log(`✅ Track ${i + 1} uploaded:`, track.TrackID);
      }

      console.log(`✅ All ${uploadedTracks.length} tracks uploaded successfully`);
      console.log('========== ALBUM SUBMISSION SUCCESS ==========\n');

      alert('Album uploaded successfully!');
      this.router.navigate(['/repository']);
    } catch (err) {
      console.error('❌ Album submission failed:', err);
      console.log('🔄 Starting rollback...');

      // Rollback: Delete uploaded tracks
      if (uploadedTracks.length > 0) {
        console.log(`Rolling back ${uploadedTracks.length} tracks...`);

        for (const track of uploadedTracks) {
          try {
            const comp = trackComps.find((c) => c.trackID === track.TrackID);
            if (comp) {
              await comp.deleteTrack();
              console.log(`✅ Rolled back track: ${track.TrackID}`);
            }
          } catch (deleteErr) {
            console.error(`⚠️ Failed to rollback track ${track.TrackID}:`, deleteErr);
          }
        }
      }

      // Rollback: Delete album
      if (createdAlbumID) {
        try {
          await firstValueFrom(this.albumService.deleteAlbum(createdAlbumID));
          console.log(`✅ Rolled back album: ${createdAlbumID}`);
        } catch (deleteErr) {
          console.error(`⚠️ Failed to rollback album:`, deleteErr);
        }
      }

      // Rollback: Delete cover
      if (this.coverFilename) {
        try {
          await firstValueFrom(this.albumService.deleteAlbumCover(this.coverFilename));
          console.log(`✅ Rolled back cover: ${this.coverFilename}`);
        } catch (deleteErr) {
          console.error(`⚠️ Failed to rollback cover:`, deleteErr);
        }
      }

      console.log('🔄 Rollback complete');
      alert('Album upload failed. All changes have been rolled back.');
    } finally {
      this.isUploading = false;
      this.uploadProgress = 0;
    }
  }

  onTrackUploaded(track: TrackExtended): void {
    console.log('Track uploaded:', track);
    // Optional: store track references if needed
  }
}
