import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '@kwe/component/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ThreadService } from '@kwe/service/threadService/thread.service';

import { environment } from '@kwe/environments/environment';

import { EnumCategory } from '@kwe/types/enumTypes/enum.types';
import { Thread } from '@kwe/types/threadTypes/thread.types';

@Component({
  selector: 'app-component-forum',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './forum.component.html',
  styleUrl: './forum.component.scss',
})
export class ForumComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  threadChunk: Thread[] = [];

  isLoading = false;
  hasMore = true;
  readonly limit = 10;

  constructor(
    private router: Router,
    private threadService: ThreadService,
  ) {
    this.threadService.stream$.subscribe((list) => {
          console.log('>>> Stream updated, thread count:', list.length);  // ← add this
    console.log('>>> Threads:', list);  // ← add this
      this.threadChunk = list;
    });
  }

  ngOnInit(): void {
    this.fetch();
  }

  get lastCursor(): string | undefined {
    return this.threadChunk.at(-1)?.ThreadID;
  }

  get firstCursor(): string | undefined {
    return this.threadChunk.at(0)?.ThreadID;
  }

  threadTrackFN(_: number, thread: Thread): string {
    return thread.ThreadID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: {
    FilterUserID?: string;
    FilterCategory?: EnumCategory;
    FilterHashtag?: string[];
    FilterFrom?: string;
    FilterTo?: string;
  }): void {
    const key = JSON.stringify(filters);
    this.hasMore = true;

    this.threadService.resetForFilters(key);
    this.fetch(undefined, filters);
  }

  loadOlder(): void {
    if (this.isLoading || !this.hasMore) return;
    this.fetch(this.lastCursor, undefined, 'down');
  }

  loadNewer(): void {
    if (this.isLoading) return;
    this.fetch(this.firstCursor, undefined, 'up');
  }

  private fetch(cursor?: string, filters?: any, direction?: 'up' | 'down'): void {
    this.isLoading = true;

    this.threadService
      .fetchChunk({
        limit: this.limit,
        cursor,
        direction,
        filters,
      })
      .subscribe({
        next: (hasMore) => {
          this.hasMore = hasMore;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Thread fetch failed:', err);
          this.isLoading = false;
          this.hasMore = false;
        },
      });
  }

  readThread(threadID: string): void {
    const thread = this.threadChunk.find((t) => t.ThreadID === threadID);
    if (thread) {
      this.router.navigate(['/thread'], { state: { thread } });
    }
  }
}
