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
  hasMoreDown = true;
  hasMoreUp = true;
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
    this.threadService
      .fetchChunk({
        limit: this.limit,
        lastID: undefined,
        filter: undefined,
      })
      .subscribe({
        next: (hasMore) => {
          this.threadChunk = this.threadService.getThreads();
          this.hasMoreDown = hasMore;
        },
        error: (err) => {
          console.error('Filter fetch failed:', err);
        },
      });
  }

  get lastCursor(): string | undefined {
    return this.threadChunk.length ? (this.threadChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.threadChunk.length ? (this.threadChunk.at(0) as any)?._id : undefined;
  }

  threadTrackFN(_: number, thread: ThreadExtended): string {
    return thread.ThreadID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: Filter): void {
    this.threadService.clearThreads();

    this.threadService
      .fetchChunk({
        limit: this.limit,
        lastID: undefined,
        ...filters,
      })
      .subscribe({
        next: (hasMore) => {
          this.threadChunk = this.threadService.getThreads();
          this.hasMoreDown = hasMore;
        },
        error: (err) => {
          console.error('Filter fetch failed:', err);
        },
      });
  }

  loadOlder(): void {
    if (!this.hasMoreDown) return;

    this.threadService
      .fetchChunk({
        limit: this.limit,
        lastID: this.lastCursor,
        direction: 'down',
      })
      .subscribe({
        next: (hasMore) => {
          this.threadChunk = this.threadService.getThreads();
          this.hasMoreDown = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.threadService
      .fetchChunk({
        limit: this.limit,
        lastID: this.firstCursor,
        direction: 'up',
      })
      .subscribe({
        next: (hasMore) => {
          this.threadChunk = this.threadService.getThreads();
          this.hasMoreUp = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  readThread(threadID: string): void {
    const thread = this.threadChunk.find((t) => t.ThreadID === threadID);
    if (thread) {
      this.router.navigate(['/thread'], { state: { thread } });
    }
  }
}