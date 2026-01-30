import { Component, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { PerformerService } from 'src/app/services/performerService/performer.service';
import { Performer } from 'src/app/types/performerTypes/performer.types';

@Component({
  selector: 'app-component-content',
  imports: [FormsModule],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss'],
})
export class ContentComponent implements OnDestroy {

  @Output() performerSelected = new EventEmitter<string>();

  performerRegex = '';
  performers: Performer[] = [];

  private scrollCursor: string | null = null;
  private fetching = false;
  private scrollDirection: 'up' | 'down' = 'down';

  selectedPerformerID: string | null = null;

  private sub: Subscription;

  constructor(private performerService: PerformerService) {
    // single source of truth
    this.sub = this.performerService.currentPerformers$.subscribe(list => {
      this.performers = list;
    });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  /* ---------- tracking ---------- */

  trackPerformerFn(_: number, performer: Performer): string {
    return performer.ID;
  }

  /* ---------- search ---------- */

  onRegexInput(): void {
    this.selectedPerformerID = null;
    this.scrollCursor = null;

    // 🔑 context reset belongs here
    this.performerService.resetForContext(this.performerRegex);

    this.fetch();
  }

  private fetch(): void {
    if (this.fetching) return;
    this.fetching = true;

    this.performerService
      .scanPerformers(this.performerRegex, this.scrollCursor, this.scrollDirection)
      .subscribe({
        next: (performers) => {
          if (performers.length) {
            // cursor always moves forward in fetch direction
            this.scrollCursor = performers[performers.length - 1].ID;
          }

          this.fetching = false;
        },
        error: () => {
          this.fetching = false;
        }
      });
  }

  /* ---------- scrolling ---------- */

  onScroll(event: Event): void {
    const target = event.target as HTMLElement;
    const threshold = 100;

    const atBottom =
      target.scrollTop + target.offsetHeight >=
      target.scrollHeight - threshold;

    const atTop = target.scrollTop <= threshold;

    if (atBottom) {
      this.onScrollDown();
    } else if (atTop) {
      this.onScrollUp();
    }
  }

  onScrollDown(): void {
    this.scrollDirection = 'down';
    this.fetch();
  }

  onScrollUp(): void {
    this.scrollDirection = 'up';
    this.fetch();
  }

  /* ---------- selection ---------- */

  selectPerformer(performerID: string): void {
    if (!performerID) {
      this.selectedPerformerID = null;
      this.performerSelected.emit('');
      return;
    }

    if (this.selectedPerformerID === performerID) {
      this.selectedPerformerID = null;
      this.performerSelected.emit('');
      return;
    }

    this.selectedPerformerID = performerID;
    this.performerSelected.emit(performerID);
  }
}