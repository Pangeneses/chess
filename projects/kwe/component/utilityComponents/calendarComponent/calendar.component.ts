import { CommonModule, DatePipe } from '@angular/common';
import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-calendar',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
})
export class CalendarComponent implements OnInit {
  /* ===================== OUTPUT ===================== */

  @Output() blurDateRange = new EventEmitter<{
    FromDate: Date;
    ToDate: Date;
  }>();

  /* ===================== CALENDAR ===================== */

  calendarDays: Date[] = [];
  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  monthOptions = [
    { label: 'January', value: 0 },
    { label: 'February', value: 1 },
    { label: 'March', value: 2 },
    { label: 'April', value: 3 },
    { label: 'May', value: 4 },
    { label: 'June', value: 5 },
    { label: 'July', value: 6 },
    { label: 'August', value: 7 },
    { label: 'September', value: 8 },
    { label: 'October', value: 9 },
    { label: 'November', value: 10 },
    { label: 'December', value: 11 },
  ];

  yearOptions: number[] = [];

  selectedMonth = new Date().getMonth();
  selectedYear = new Date().getFullYear();

  /* ===================== INTERACTION ===================== */

  // Two neutral anchors — no semantics during interaction
  anchorLeft = new Date();
  anchorRight = new Date();

  // Which anchor the user is editing
  selectedEdge: 'left' | 'right' = 'left';

  /* ===================== INIT ===================== */

  ngOnInit(): void {
    this.generateYearOptions();
    this.generateCalendar();
    this.emitNormalizedRange();
  }

  /* ===================== HELPERS ===================== */

  stripTime(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  }

  /* ===================== RENDER (PURE) ===================== */

  get renderStart(): Date {
    return this.stripTime(this.anchorLeft) <= this.stripTime(this.anchorRight)
      ? this.anchorLeft
      : this.anchorRight;
  }

  get renderEnd(): Date {
    return this.stripTime(this.anchorLeft) <= this.stripTime(this.anchorRight)
      ? this.anchorRight
      : this.anchorLeft;
  }

  /* ===================== CALENDAR BUILD ===================== */

  generateYearOptions(): void {
    for (let y = 1800; y <= 3000; y++) {
      this.yearOptions.push(y);
    }
  }

  generateCalendar(): void {
    this.calendarDays = [];

    const firstDay = new Date(this.selectedYear, this.selectedMonth, 1);
    const startDay = firstDay.getDay();
    const daysInMonth = new Date(this.selectedYear, this.selectedMonth + 1, 0).getDate();

    const prevMonth = this.selectedMonth === 0 ? 11 : this.selectedMonth - 1;
    const prevYear = this.selectedMonth === 0 ? this.selectedYear - 1 : this.selectedYear;
    const daysInPrevMonth = new Date(prevYear, prevMonth + 1, 0).getDate();

    if (startDay === 0) {
      for (let i = 6; i >= 0; i--) {
        this.calendarDays.push(new Date(prevYear, prevMonth, daysInPrevMonth - i));
      }
    }

    for (let i = startDay - 1; i >= 0; i--) {
      this.calendarDays.push(new Date(prevYear, prevMonth, daysInPrevMonth - i));
    }

    for (let i = 1; i <= daysInMonth; i++) {
      this.calendarDays.push(new Date(this.selectedYear, this.selectedMonth, i));
    }

    const nextMonth = this.selectedMonth === 11 ? 0 : this.selectedMonth + 1;
    const nextYear = this.selectedMonth === 11 ? this.selectedYear + 1 : this.selectedYear;

    if (startDay === 0) {
      while (this.calendarDays.length < 42) {
        const d = this.calendarDays.length - (startDay + 7 + daysInMonth) + 1;
        this.calendarDays.push(new Date(nextYear, nextMonth, d));
      }
    } else {
      while (this.calendarDays.length < 42) {
        const d = this.calendarDays.length - (startDay + daysInMonth) + 1;
        this.calendarDays.push(new Date(nextYear, nextMonth, d));
      }
    }
  }

  /* ===================== USER INPUT ===================== */

  onCalendarCellClick(date: Date): void {
    const clicked = new Date(date);

    if (this.selectedEdge === 'left') {
      this.anchorLeft = clicked;
    } else {
      this.anchorRight = clicked;
    }

    this.emitNormalizedRange();
  }

  /* ===================== EMIT (ONLY PLACE WITH SEMANTICS) ===================== */

  emitNormalizedRange(): void {
    const a = this.stripTime(this.anchorLeft);
    const b = this.stripTime(this.anchorRight);

    let from: Date;
    let to: Date;

    from = new Date(this.anchorLeft);
    from.setHours(0, 0, 0, 0);

    to = new Date(this.anchorRight);
    to.setHours(23, 59, 59, 999);

    this.blurDateRange.emit({
      FromDate: from,
      ToDate: to,
    });
  }

  isSimple = true;

  onSimple() {
    this.isSimple = true;
  }

  onAdvanced() {
    this.isSimple = false;
  }
}
