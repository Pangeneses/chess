import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { DocumentComponent } from '@kwe/component/documentComponent/document.component'
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '@kwe/service/userService/user.service';
import { ArticleService } from '@kwe/service/articleService/article.service';
import { JournalService } from '@kwe/service/journalService/journal.service';

import { environment } from '@kwe/environments/environment';

import { Journal } from '@kwe/types/journalTypes/journal.types';
import { EnumCategory } from "@kwe/types/enumTypes/enum.types";

@Component({
  selector: 'app-component-compose',
  imports: [
    DocumentComponent,
    CommonModule,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
    FormsModule,
  ],
  templateUrl: './compose.component.html',
  styleUrl: './compose.component.scss',
})
export class ComposeComponent implements OnInit {

  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentUser: any = null;

  richTextContent: string = '';

  userJournal: Journal | null = null;

  bannerURL = this.JBANNER_REPO + '/d741b779-9c57-472a-a983-5c1dcaef7426.webp';

  constructor(
    private router: Router,
    private userService: UserService,
    private articleService: ArticleService,
    private journalService: JournalService) {
  }

  ngOnInit(): void {

    this.userService.currentUser$.subscribe((userForm) => {

      if (userForm) {

        this.CurrentUser = userForm.getRawValue();

      }

    });

    this.journalService.getJournalByUserID(this.CurrentUser.ID).subscribe({
      next: (journal: Journal | null) => {

        console.log(journal);

        if(journal) {

          this.userJournal = journal;

          this.bannerURL = this.JBANNER_REPO + '/' + journal.JournalBanner;

          console.log(this.userJournal.JournalDesc + ' ' + this.bannerURL);

        }
        
      },
      error: (err) => {
        console.error('Failed to fetch journal:', err);
      }
    });

  }

  EnumCategory = EnumCategory;
  categoryOptions = Object.entries(EnumCategory).map(([key, value]) => ({
    label: value,
    value: key,
  }));
  selectedCategory: keyof typeof EnumCategory = 'Unspecified';

  hashtagInput: string = '';

  CategoryTrackFN(index: number, category: { label: string; value: string }): string {
    return category.value;
  }

  onHashtagInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;

    // Allow only letters, numbers, #, and spaces
    const cleaned = raw.replace(/[^#a-zA-Z0-9 ]/g, '');

    // Normalize spacing and hashtags
    this.hashtagInput = cleaned
      .split(/\s+/)
      .filter(Boolean)
      .map(tag => tag.startsWith('#') ? tag : '#' + tag)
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
      .map(tag => tag.trim())
      .filter(tag => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);
  }

  articleTitle: string = '';

  today = new Date();

  submitArticle(): void {

    if (!this.articleTitle || !this.richTextContent) {

      alert('Title and content are required.');

      return;

    }

    if (!this.CurrentUser?.ID) {

      alert('Cannot submit article: missing user ID.');

      return;

    }

    const articleData: any = {
      ArticleUserID: this.CurrentUser.ID,
      ArticleTitle: this.articleTitle,
      ArticleBody: this.richTextContent,
      ArticleCategory: this.selectedCategory as EnumCategory,
      ArticleDate: this.today.toISOString(),
      ArticleHashtags: this.parseHashtags(this.hashtagInput),
    };

    this.articleService.postArticle(articleData).subscribe({
      next: () => {

        alert('Article uploaded!');

        this.router.navigate(['/repository']);

      },
      error: (err) => {

        console.error('Upload error', err);

        if (err.error) {

          console.error('Backend error:', err.error);

          if (err.error.details) {

            console.error('Validation details:', err.error.details);

            alert(
              'Validation failed:\n' +
              Object.entries(err.error.details)
                .map(([field, info]: any) => `${field}: ${info.message || JSON.stringify(info)}`)
                .join('\n'),
            );
          } else {

            alert('Upload failed: ' + (err.error.error || 'Unknown server error.'));

          }
        } else if (err.message) {

          alert('Upload failed: ' + err.message);

        } else {

          alert('Upload failed: Unknown error');

        }

      },

    });

  }

}
