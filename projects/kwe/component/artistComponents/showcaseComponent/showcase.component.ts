import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../../component/utilityComponents/categoryComponent/category.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { Artist } from '../../../types/artistType/artist.type';
import { CategoryFilter, CategoryEnum, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-showcase',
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
  templateUrl: './showcase.component.html',
  styleUrl: './showcase.component.scss',
})
export class ShowcaseComponent implements OnInit {
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentUser: UserExtended | null = null;

  richTextContent: string = 'Enter about information here.';

  abannerFile: File | null = null;
  abannerURL = this.ABANNER_REPO + '/25f13215-abe6-499b-8507-4b38b0b8ca11.webp';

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

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Artist,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  hashtagInput: string = '';

  artistName: string = '';

  today = new Date();

  autoSize(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    const maxHeight = window.innerHeight * 0.25;

    el.style.height = 'auto';
    const newHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${newHeight}px`;
  }

  submitArtist(): void {
    if (!this.artistName || !this.richTextContent) {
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
      About: this.categoryFilter,
      Location: this.today.toISOString(),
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
