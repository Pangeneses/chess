import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ThreadService } from '../../../service/threadService/thread.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { ThreadExtended } from '../../../types/threadTypes/thread.types';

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

  threadChunk: ThreadExtended[] = [];

  isLoading = false;
  hasMore = true;
  readonly limit = 10;

  constructor(
    private router: Router,
    private threadService: ThreadService,
  ) {
    this.threadService.threads$.subscribe((list) => {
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

  threadTrackFN(_: number, thread: ThreadExtended): string {
    return thread.ThreadID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: Filter): void {
    const key = JSON.stringify(filters);
    this.hasMore = true;

    this.threadService.resetForFilters(key);
    this.fetch(this.lastCursor, 'down', filters);
  }

  loadOlder(): void {
    if (this.isLoading || !this.hasMore) return;
    this.fetch(this.lastCursor, 'down', undefined);
  }

  loadNewer(): void {
    if (this.isLoading) return;
    this.fetch(this.lastCursor, 'up', undefined);
  }

  private fetch(
    lastID?: string, 
    direction?: 'up' | 'down', 
    filter?: Filter): void {
    this.isLoading = true;

    this.threadService
      .fetchChunk({
        limit: this.limit,
        lastID,
        direction,
        filter,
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