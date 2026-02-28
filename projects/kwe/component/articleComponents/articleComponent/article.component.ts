import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../../component/utilityComponents/titleComponent/title.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ArticleService } from '../../../service/articleService/article.service';

import { environment } from '../../../environments/environment';

import { ArticleExtended } from '../../../types/articleTypes/article.types';
import { CategoryEnum, UnspecifiedEnum } from '@kwe/types/enumTypes/enum.types';

@Component({
  selector: 'app-component-article',
  imports: [
    FormsModule,
    CommonModule,
    HeaderComponent,
    TitleComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss'],
})
export class ArticleComponent implements OnInit {
  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentArticle: ArticleExtended | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const navigation = this.router.currentNavigation();
    const stateArticle = navigation?.extras?.state?.['article'] || history.state?.article;

    if (stateArticle) {
      this.CurrentArticle = stateArticle;
      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe((params) => {
      const articleID = params['id'];

      if (articleID) {
        this.loadArticle(articleID);
      } else {
        this.error = 'No Article ID provided.';
        this.loading = false;
      }
    });
  }

  loadArticle(articleID: string) {
    this.loading = true;

    this.articleService.getArticleByID(articleID).subscribe({
      next: (response) => {
        const articleData = response.Article || response;

        if (!articleData) {
          this.error = 'Article not found.';
          this.loading = false;
          return;
        }

        this.CurrentArticle = articleData;
        this.loading = false;
        console.log(this.CurrentArticle);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading article:', err);
        this.error = 'Failed to load article.';
        this.loading = false;
      },
    });
  }

  async newLink() {
    if (!this.CurrentArticle) return;

    const baseUrl = window.location.origin;
    const payload = `article|${this.CurrentArticle.ArticleID}`;
    const shareToken = btoa(payload);
    const shareUrl = `${baseUrl}/gate/${shareToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Share link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
