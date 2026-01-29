import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../headerComponent/header.component';
import { FNavComponent } from '../fnavComponent/fnav.component';
import { FooterComponent } from '../footerComponent/footer.component';

import { ThreadService } from '../../services/threadService/thread.service';

import { environment } from '@kwe/environments/environment';

import { Thread, EnumForumCategory } from '../../types/threadTypes/thread.types'

@Component({
  selector: 'app-component-findex',
  imports: [
    CommonModule,
    HeaderComponent,
    FNavComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './findex.component.html',
  styleUrl: './findex.component.scss',
})
export class FIndexComponent {

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  threadChunk: Thread[] = [];

  isLoading = false;
  hasMore = true;
  readonly limit = 10;

  constructor(
    private router: Router,
    private threadService: ThreadService,
  ) {
    this.threadService.stream$.subscribe(list => {
      this.threadChunk = list;
    });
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
    ThreadUserID?: string;
    ThreadCategory?: EnumForumCategory;
    ThreadHashtags?: string[];
    ThreadFrom?: string;
    ThreadTo?: string;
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

  private fetch(
    cursor?: string,
    filters?: any,
    direction?: 'up' | 'down'
  ): void {

    this.isLoading = true;

    this.threadService.fetchChunk({
      limit: this.limit,
      cursor,
      direction,
      filters,
    }).subscribe({
      next: hasMore => {
        this.hasMore = hasMore;
        this.isLoading = false;
      },
      error: err => {
        console.error('Thread fetch failed:', err);
        this.isLoading = false;
        this.hasMore = false;
      }
    });
  }

  readThread(threadID: string): void {
    const thread = this.threadChunk.find(t => t.ThreadID === threadID);
    if (thread) {
      this.router.navigate(['/freader'], { state: { thread } });
    }
  }
}
