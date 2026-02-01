import { Component, EventEmitter, Output, OnInit, ViewEncapsulation } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { CalendarComponent } from '../../component/calendarComponent/calendar.component';
import { UsersComponent } from '../../component/usersComponent/users.component';

import { EnumCategory } from "../../types/enumTypes/enum.types";

@Component({
  selector: 'app-component-filter',
  imports: [
    CalendarComponent,
    UsersComponent,
    ReactiveFormsModule,
    FormsModule,
  ],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements OnInit {

  @Output() filtersChanged = new EventEmitter<{
    FilterCategory?: EnumCategory;
    FilterHashtags?: string[];
    FilterUserID?: string;
    FilterFrom?: string;
    FilterTo?: string;
  }>();

  constructor() { }

  ngOnInit() { }

  EnumCategory = EnumCategory;
  categoryOptions = Object.values(EnumCategory).map((value) => ({
    label: value,
    value: value,
  }));
  selectedCategory: EnumCategory = EnumCategory.Unspecified;

  categoryTrackFN(index: number, category: { label: string; value: EnumCategory }): string {
    return category.value;
  }

  onCategoryChange(category: EnumCategory) {

    this.selectedCategory = category;

    this.fetchThreads();

  }

  hashtags = '';

  formatHashtags() {
    this.hashtags = this.hashtags
      .split(/\s+/)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .map((tag) => tag.replace(/[^#a-zA-Z0-9]/g, ''))
      .join(' ');

    this.fetchThreads();
  }

  selectedUser = '';

  onSelectedUserChange(user: string): void {

    this.selectedUser = user;

    this.fetchThreads();

  }

  dateRange: { FromDate: Date | null; ToDate: Date | null } = {
    FromDate: null,
    ToDate: null
  };

  onDateRangeUpdate(filters: {
    FromDate: Date;
    ToDate: Date;
  }): void {

    this.dateRange.FromDate = filters.FromDate;

    this.dateRange.ToDate = filters.ToDate;

    this.fetchThreads();

  }

  private fetchTimer: ReturnType<typeof setTimeout> | null = null;

  fetchThreads() {

    if (this.fetchTimer !== null) {

      clearTimeout(this.fetchTimer);

    }

    this.fetchTimer = setTimeout(() => {

      const tagList = this.hashtags.split(/\s+/).filter((tag) => tag.startsWith('#'));

      const FilterFrom = this.dateRange.FromDate?.toISOString();

      const FilterTo = this.dateRange.ToDate?.toISOString();

      this.filtersChanged.emit({
        FilterCategory: this.selectedCategory !== EnumCategory.Unspecified ? this.selectedCategory : undefined,
        FilterHashtags: tagList.length > 0 ? tagList : undefined,
        FilterUserID: this.selectedUser || undefined,
        FilterFrom,
        FilterTo
      });
    }, 250);
  }
}
