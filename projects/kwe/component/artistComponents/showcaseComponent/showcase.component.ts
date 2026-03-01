import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../../component/siteComponents/headerComponent/header.component';

import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { Artist, ArtistExtended } from '../../../types/artistType/artist.type';

@Component({
  selector: 'app-component-showcase',
  imports: [FormsModule, CommonModule, HeaderComponent, RouterLink, RouterLinkActive],
  templateUrl: './showcase.component.html',
  styleUrl: './showcase.component.scss',
})
export class ShowcaseComponent {
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentUser: UserExtended | null = null;
  CurrentArtist: ArtistExtended | null = null;

  isNew = true;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  abannerFile: File | null = null;
  abannerURL = this.ABANNER_REPO + '/25f13215-abe6-499b-8507-4b38b0b8ca11.png';

  artistName = '';
  artistAbout = '';
  artistLocation = '';

  constructor(
    private router: Router,
    private userService: UserService,
    private artistService: ArtistService,
    private cdr: ChangeDetectorRef,
  ) {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (!this.CurrentUser || this.CurrentUser.Username === 'guestuser') {
        this.router.navigate(['/']);
        return;
      }
    });
  }

  onUserChanged(user: UserExtended): void {
    this.CurrentUser = user;
    this.artistService.getArtistByUserID(this.CurrentUser.ID).subscribe({
      next: (artist) => {
        if (!artist) {
          this.isNew = true;
          return;
        }

        this.CurrentArtist = artist;
        this.isNew = false;

        this.artistName = artist.Name;
        this.artistAbout = artist.About;
        this.artistLocation = artist.Location;

        if (artist.ABanner) {
          this.abannerURL = artist.ABanner;
        }
      },
      error: (err) => console.error('Failed to load artist:', err),
    });
    this.cdr.detectChanges();
  }

  private async loadBannerFileFromURL() {
    const response = await fetch('/srv/cerberus/api/public/abanner/' + this.abannerURL);
    const blob = await response.blob();
    this.abannerFile = new File([blob], '/srv/cerberus/api/public/abanner/' + this.abannerURL, {
      type: blob.type,
    });
    console.log(this.abannerFile);
  }

  autoSize(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    const maxHeight = window.innerHeight * 0.25;

    el.style.height = 'auto';
    const newHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${newHeight}px`;
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      alert('Only JPG or WEBP images are allowed.');
      input.value = '';
      this.abannerFile = null;
      this.abannerURL = this.ABANNER_REPO + '/25f13215-abe6-499b-8507-4b38b0b8ca11.png';
      return;
    }

    this.abannerFile = file;

    const reader = new FileReader();
    reader.onload = () => (this.abannerURL = reader.result as string);
    reader.readAsDataURL(file);
  }

  submitArtist(): void {
    if (!this.artistName || !this.artistAbout) {
      alert('Title and content are required.');
      return;
    }

    if (!this.CurrentUser?.ID) {
      alert('Cannot submit artist: missing user ID.');
      return;
    }

    if (!this.abannerFile) {
      alert('Please upload a banner image before submitting your artist profile.');
      return;
    }

    const locationPattern = /^[a-zA-Z0-9-;, ]+$/;
    if (!locationPattern.test(this.artistLocation)) {
      alert(
        'Location contains invalid characters. Allowed: letters, numbers, spaces, hyphens, semicolons, commas.',
      );
      return;
    }

    const artistData: Artist = {
      UserID: this.CurrentUser.ID,
      Name: this.artistName,
      ABanner: '',
      About: this.artistAbout,
      Location: this.artistLocation,
    };

    this.artistService.saveArtist(artistData, this.abannerFile).subscribe({
      next: (res) => {
        alert('Artist uploaded!');
        this.CurrentArtist = res;
        this.router.navigate(['/artists']);
      },

      error: (err) => {
        console.error('Artist save failed:', err);

        const message = err?.error?.error || err?.error?.message || err?.message || 'Unknown error';

        alert('Upload failed: ' + message);
      },
    });
  }
}
