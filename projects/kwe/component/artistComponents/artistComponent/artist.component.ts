import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '@kwe/types/artistType/artist.type';

@Component({
  selector: 'app-component-artist',
  imports: [FormsModule, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './artist.component.html',
  styleUrl: './artist.component.scss',
})
export class ArtistComponent implements OnInit {
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentArtist: ArtistExtended | null = null;
  CurrentUser: UserExtended | null = null;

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

          this.CurrentArtist = artist;

          this.artistName = artist.Name;
          this.artistAbout = artist.About;
          this.artistLocation = artist.Location;

          console.log(this.artistName, this.artistAbout, this.artistLocation);


          if (artist.ABanner) {
            this.abannerURL = artist.ABanner;
          }
        },
        error: (err) => {
          console.error('Failed to load artist:', err);
        },
      });
    });
  }

}
