import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../headerComponent/header.component';
import { ANavComponent } from '../anavComponent/anav.component';
import { FooterComponent } from '../footerComponent/footer.component';

import { ArticleService } from '../../services/articleService/article.service';

import { environment } from '@kwe/environments/environment';

import { ArticleExtended, EnumArticleCategory } from '../../types/articleTypes/article.types'

@Component({
  selector: 'app-component-aindex',
  imports: [
    CommonModule,
    HeaderComponent,
    ANavComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './aindex.component.html',
  styleUrl: './aindex.component.scss',
})
export class AIndexComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.cerberus.public;

  articleChunk: ArticleExtended[] = [];
  hasMoreDown = true;
  hasMoreUp = true;

  readonly limit = 10;

  constructor(
    private router: Router,
    private articleService: ArticleService,
  ) {}

  get lastCursor(): string | undefined {
    return this.articleChunk.length
      ? (this.articleChunk.at(-1) as any)?._id
      : undefined;
  }

  get firstCursor(): string | undefined {
    return this.articleChunk.length
      ? (this.articleChunk.at(0) as any)?._id
      : undefined;
  }

  articleTrackFN(_: number, article: ArticleExtended): string {
    return article.ArticleID;
  }

  ngOnInit(): void {}

  onFiltersChanged(filters: {
    ArticleUserID?: string;
    ArticleCategory?: EnumArticleCategory;
    ArticleHashtags?: string[];
    ArticleFrom?: string;
    ArticleTo?: string;
  }): void {

    this.articleService.clearArticles();

    this.articleService.fetchArticleChunk({
      limit: this.limit,
      lastID: undefined,
      ...filters,
    }).subscribe({
      next: (hasMore) => {
        this.articleChunk = this.articleService.getCurrentArticles();
        this.hasMoreDown = hasMore;
      },
      error: (err) => {
        console.error('Filter fetch failed:', err);
      },
    });
  }

  loadOlder(): void {
    if (!this.hasMoreDown) return;

    this.articleService.fetchArticleChunk({
      limit: this.limit,
      lastID: this.lastCursor,
      direction: 'down',
    }).subscribe({
      next: (hasMore) => {
        this.articleChunk = this.articleService.getCurrentArticles();
        this.hasMoreDown = hasMore;
      },
      error: (err) => console.error(err),
    });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.articleService.fetchArticleChunk({
      limit: this.limit,
      lastID: this.firstCursor,
      direction: 'up',
    }).subscribe({
      next: (hasMore) => {
        this.articleChunk = this.articleService.getCurrentArticles();
        this.hasMoreUp = hasMore;
      },
      error: (err) => console.error(err),
    });
  }

  loadMore(): void {
    this.loadOlder();
  }

  readArticle(articleID: string): void {
    this.router.navigate(['/areader'], {
      queryParams: { id: articleID },
    });
  }
}
