import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../../component/utilityComponents/categoryComponent/category.component';
import { PassportComponent } from '../../../component/passportComponents/passportComponent/passport.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { ArticleService } from '../../../service/articleService/article.service';
import { JournalService } from '../../../service/journalService/journal.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { Journal } from '../../../types/journalTypes/journal.types';
import { CategoryFilter, CategoryEnum, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-compose',
  imports: [
    CommonModule,
    CategoryComponent,
    PassportComponent,
    DocumentComponent,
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

  CurrentUser: UserExtended | null = null;

  richTextContent: string = '';

  isPassport = false;
  userJournal: Journal | null = null;

  bannerURL = this.JBANNER_REPO + '/camera.webp';

  constructor(
    private router: Router,
    private userService: UserService,
    private articleService: ArticleService,
    private journalService: JournalService,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }

      this.journalService.getJournalByUserID(this.CurrentUser.ID).subscribe({
        next: (journal: Journal | null) => {
          if (journal) {
            this.userJournal = journal;
            this.bannerURL = this.JBANNER_REPO + '/' + journal.JournalBanner;
            return;
          } else {
            this.isPassport = true;
            return;
          }
        },
        error: (err) => {
          console.error('Failed to fetch journal:', err);
        },
      });
    });
  }

  showExitModal = false;

  onClosePassport() {
    this.journalService.getJournalByUserID(this.CurrentUser!.ID).subscribe({
      next: (journal: Journal | null) => {
        if (journal) {
          this.userJournal = journal;
          this.bannerURL = this.JBANNER_REPO + '/' + journal.JournalBanner;
          this.isPassport = false;
          return;
        } else {
          this.showExitModal = true;
          return;
        }
      },
      error: (err) => {
        console.error('Failed to fetch journal:', err);
      },
    });
  }

  onExitYes() {
    this.showExitModal = false;
    this.router.navigate(['/repository']);
  }

  onExitNo() {
    this.showExitModal = false;
    this.isPassport = true;
  }

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Unspecified,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  onCategoryChanged(filter: CategoryFilter): void {
    this.categoryFilter = filter;
  }

  hashtagInput: string = '';

  CategoryTrackFN(index: number, category: { label: string; value: string }): string {
    return category.value;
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

  articleTitle: string = '';

  showPlaceholder = true;

  onFocus() {
    this.showPlaceholder = false;
  }

  onBlur(event: FocusEvent) {
    const content = (event.target as HTMLElement).textContent?.trim() || '';
    this.articleTitle = content;
    this.showPlaceholder = content === '';
  }

  onInput(event: Event) {
    const content = (event.target as HTMLElement).textContent?.trim() || '';
    this.articleTitle = content;
    this.showPlaceholder = content === '';
  }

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
      ArticleCategory: this.categoryFilter,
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
