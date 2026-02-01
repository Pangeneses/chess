import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '@kwe/component/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ArticleService } from '@kwe/service/articleService/article.service';

import { environment } from '@kwe/environments/environment';

import { ArticleExtended } from '@kwe/types/articleTypes/article.types';
import { EnumCategory } from '@kwe/types/enumTypes/enum.types';

@Component({
  selector: 'app-component-repository',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './repository.component.html',
  styleUrl: './repository.component.scss',
})
export class RepositoryComponent implements OnInit {
  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  articleChunk: ArticleExtended[] = [];
  hasMoreDown = true;
  hasMoreUp = true;

  readonly limit = 10;

  constructor(
    private router: Router,
    private articleService: ArticleService,
  ) {}

  get lastCursor(): string | undefined {
    return this.articleChunk.length ? (this.articleChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.articleChunk.length ? (this.articleChunk.at(0) as any)?._id : undefined;
  }

  articleTrackFN(_: number, article: ArticleExtended): string {
    return article.ArticleID;
  }

  ngOnInit(): void {}

  onFiltersChanged(filters: {
    FilterUserID?: string;
    FilterCategory?: EnumCategory;
    FilterHashtag?: string[];
    FilterFrom?: string;
    FilterTo?: string;
  }): void {
    this.articleService.clearArticles();

    this.articleService
      .fetchArticleChunk({
        limit: this.limit,
        lastID: undefined,
        ...filters,
      })
      .subscribe({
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

    this.articleService
      .fetchArticleChunk({
        limit: this.limit,
        lastID: this.lastCursor,
        direction: 'down',
      })
      .subscribe({
        next: (hasMore) => {
          this.articleChunk = this.articleService.getCurrentArticles();
          this.hasMoreDown = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.articleService
      .fetchArticleChunk({
        limit: this.limit,
        lastID: this.firstCursor,
        direction: 'up',
      })
      .subscribe({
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
    this.router.navigate(['/article'], {
      queryParams: { id: articleID },
    });
  }
}
