import { Component, OnChanges, Output, Input, EventEmitter } from '@angular/core';

export enum ChronoFormat {
  HHMMSS = 'HHMMSS',
  MMDDYYYY = 'MMDDYYYY',
  CHRONO = 'CHRONO', // MM/DD/YYYY HH:MM:SS TZ
}

@Component({
  selector: 'app-component-chrono',
  templateUrl: './chrono.component.html',
  styleUrls: ['./chrono.component.scss'],
})
export class ChronoComponent implements OnChanges {
  @Input() label = '';
  @Input() txt = '';
  @Input() format: ChronoFormat = ChronoFormat.CHRONO;

  value = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  ngOnChanges(): void {
    if (this.txt != null) {
      this.value = this.normalize(this.txt);
      this.isValid = this.value.length > 0;
      if (this.isValid) {
        this.txt = this.value;
      } else {
        this.txt = '';
        this.value = '';
      }
    }
  }

  current(): string {
    const now = new Date();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const yyyy = now.getFullYear();

    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');

    switch (this.format) {
      case ChronoFormat.HHMMSS:
        return `${hh}:${min}:${ss}`;

      case ChronoFormat.MMDDYYYY:
        return `${mm}/${dd}/${yyyy}`;

      case ChronoFormat.CHRONO:
      default:
        return `${mm}/${dd}/${yyyy} ${hh}:${min}:${ss} ${tz}`;
    }
  }

  onInput(event: any): void {
    this.value = this.normalize(event.target.value);
    this.isValid = this.value.length > 0;
    if (this.isValid) {
      this.txt = this.value;
    } else {
      this.txt = '';
      this.value = '';
    }
  }

  private normalize(value: string): string {
    value = value.trim();

    switch (this.format) {
      // HH:MM:SS
      case ChronoFormat.HHMMSS: {
        value = value.replace(/[^0-9]/g, '').slice(0, 6);

        if (value.length >= 3) value = value.slice(0, 2) + ':' + value.slice(2);

        if (value.length >= 6) value = value.slice(0, 5) + ':' + value.slice(5);

        return value;
      }

      // MM/DD/YYYY
      case ChronoFormat.MMDDYYYY: {
        value = value.replace(/[^0-9]/g, '').slice(0, 8);

        if (value.length >= 3) value = value.slice(0, 2) + '/' + value.slice(2);

        if (value.length >= 6) value = value.slice(0, 5) + '/' + value.slice(5);

        return value;
      }

      // CHRONO → MM/DD/YYYY HH:MM:SS TZ
      case ChronoFormat.CHRONO:
      default: {
        value = value.replace(/[^A-Za-z0-9 :\/\-]/g, '').slice(0, 64);

        const parsed = new Date(value);
        if (!isNaN(parsed.getTime())) {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
          const local = new Date(parsed.toLocaleString('en-US', { timeZone: tz }));

          const mm = String(local.getMonth() + 1).padStart(2, '0');
          const dd = String(local.getDate()).padStart(2, '0');
          const yyyy = local.getFullYear();

          const hh = String(local.getHours()).padStart(2, '0');
          const min = String(local.getMinutes()).padStart(2, '0');
          const ss = String(local.getSeconds()).padStart(2, '0');

          return `${mm}/${dd}/${yyyy} ${hh}:${min}:${ss} ${tz}`;
        }

        return value;
      }
    }
  }
}
