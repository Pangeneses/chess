import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { ArticleService } from '../../../service/articleService/article.service';

import { environment } from '../../../environments/environment';

import { ArticleExtended } from '../../../types/articleTypes/article.types';
import { Filter } from '../../../types/filterTypes/filter.types';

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

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private articleService: ArticleService,
  ) {
    this.articleService.articles$.subscribe((list) => {
      this.articleChunk = list;
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.articleService
      .fetchChunk({
        limit: this.limit,
        lastID: undefined,
        filter: undefined,
      })
      .subscribe({
        next: (hasMore) => {
          this.articleChunk = this.articleService.getArticles();
          this.hasMoreDown = hasMore;
        },
        error: (err) => {
          console.error('Filter fetch failed:', err);
        },
      });    
  }

  get lastCursor(): string | undefined {
    return this.articleChunk.length ? (this.articleChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.articleChunk.length ? (this.articleChunk.at(0) as any)?._id : undefined;
  }

  articleTrackFN(_: number, article: ArticleExtended): string {
    return article.ArticleID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: Filter): void {
    this.articleService.clearArticles();

    this.articleService
      .fetchChunk({
        limit: this.limit,
        lastID: undefined,
        ...filters,
      })
      .subscribe({
        next: (hasMore) => {
          this.articleChunk = this.articleService.getArticles();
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
      .fetchChunk({
        limit: this.limit,
        lastID: this.lastCursor,
        direction: 'down',
      })
      .subscribe({
        next: (hasMore) => {
          this.articleChunk = this.articleService.getArticles();
          this.hasMoreDown = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.articleService
      .fetchChunk({
        limit: this.limit,
        lastID: this.firstCursor,
        direction: 'up',
      })
      .subscribe({
        next: (hasMore) => {
          this.articleChunk = this.articleService.getArticles();
          this.hasMoreUp = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  readArticle(articleID: string): void {
    const article = this.articleChunk.find((t) => t.ArticleID === articleID);
    if (article) {
      this.router.navigate(['/article'], { state: { article } });
    }
  }
}
