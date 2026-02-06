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
    this.fetch(this.filtered, undefined, undefined);  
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

  filtered: Filter | undefined = undefined;

  onFiltersChanged(filters: Filter): void {
    this.articleService.clearArticles();

    this.filtered = filters;

    this.fetch(this.filtered, undefined, 'down');
  }

  loadOlder(): void {
    if (!this.hasMoreUp) return;

    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  private fetch(filter: Filter | undefined, lastID?: string, direction?: 'up' | 'down'): void {
    this.isLoading = true;

    this.articleService
      .fetchChunk({
        limit: this.limit,
        lastID,
        direction,
        filter,
      })
      .subscribe({
        next: (hasMore) => {
          if (direction === 'up') {
            this.hasMoreUp = hasMore;
          } else {
            this.hasMoreDown = hasMore;
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Thread fetch failed:', err);
          if (direction === 'up') {
            this.hasMoreUp = false;
          } else {
            this.hasMoreDown = false;
          }
          this.isLoading = false;
        },
      });
  }

  readArticle(articleID: string): void {
    const article = this.articleChunk.find((t) => t.ArticleID === articleID);
    if (article) {
      this.router.navigate(['/article'], { state: { article } });
    }
  }
}
