import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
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

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }
    });
  }

  autoSize(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    const maxHeight = window.innerHeight * 0.25;

    el.style.height = 'auto';
    const newHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${newHeight}px`;
  }

  submitArtist(): void {
    console.log(this.artistName);

    console.log(this.artistAbout);

    console.log(this.artistLocation);

    if (!this.artistName || !this.artistAbout) {
      alert('Title and content are required.');
      return;
    }

    if (!this.CurrentUser?.ID) {
      alert('Cannot submit artist: missing user ID.');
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
