import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-showcase',
  imports: [FormsModule, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './showcase.component.html',
  styleUrl: './showcase.component.scss',
})
export class ShowcaseComponent implements OnInit {
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentUser: UserExtended | null = null;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  abannerFile: File | null = null;
  abannerURL = this.ABANNER_REPO + '/25f13215-abe6-499b-8507-4b38b0b8ca11.webp';

  artistName: string = '';

  artistAbout: string = '';

  artistLocation: string = '';

  constructor(
    private router: Router,
    private userService: UserService,
    private artistService: ArtistService,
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

          this.artistName = artist.Name;
          this.artistAbout = artist.About;
          this.artistLocation = artist.Location;

          if (artist.ABanner) {
            this.abannerURL = artist.ABanner;
            this.loadBannerFileFromURL();
          }
        },
        error: (err) => {
          console.error('Failed to load artist:', err);
        },
      });
    });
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

    if (input.files && input.files.length > 0) {
      this.abannerFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => (this.abannerURL = reader.result as string);

      reader.readAsDataURL(this.abannerFile);
    }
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

    const defaultBanner = this.ABANNER_REPO + '/25f13215-abe6-499b-8507-4b38b0b8ca11.webp';
    if (this.abannerURL === defaultBanner) {
      alert('Please upload a banner image before submitting your artist profile.');
      return;
    }

    // Location validation
    const locationPattern = /^[a-zA-Z0-9-;, ]+$/;
    if (!locationPattern.test(this.artistLocation)) {
      alert(
        'Location contains invalid characters. Allowed: letters, numbers, spaces, hyphens, semicolons, commas.',
      );
      return;
    }

    const artistData: any = {
      UserID: this.CurrentUser.ID,
      Name: this.artistName,
      ABanner: this.abannerURL,
      About: this.artistAbout,
      Location: this.artistLocation,
    };

    const pass = this.artistService.saveArtist(artistData, this.abannerFile!);

    if (pass) {
      alert('Artist uploaded!');
      this.router.navigate(['/artists']);
    } else {
      alert('Upload failed: Unknown error');
    }
  }
}
