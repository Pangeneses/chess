import { Component, EventEmitter, Output, OnInit, ViewEncapsulation } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { CalendarComponent } from '@kwe/component/calendarComponent/calendar.component';
import { ContentComponent } from '../contentComponent/content.component';

import { EnumCategory } from 'src/app/types/catagoryTypes/catagory.types';

export interface ContentFilters {
  Category?: EnumCategory;
  Hashtags?: string[];
  PerformerID?: string;
  From?: string;
  To?: string;
}

@Component({
  selector: 'app-component-filter',
  imports: [
    CalendarComponent,
    ContentComponent,
    ReactiveFormsModule,
    FormsModule,
  ],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class FilterComponent implements OnInit {

  @Output() filtersChanged = new EventEmitter<ContentFilters>();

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
    this.fetchContent();
  }

  hashtags = '';

  formatHashtags() {
    this.hashtags = this.hashtags
      .split(/\s+/)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .map((tag) => tag.replace(/[^#a-zA-Z0-9]/g, ''))
      .join(' ');

    this.fetchContent();
  }

  selectedPerformer = '';

  onSelectedPerformerChange(performerID: string): void {
    this.selectedPerformer = performerID;
    this.fetchContent();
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
    this.fetchContent();
  }

  private fetchTimer: ReturnType<typeof setTimeout> | null = null;

  fetchContent() {
    if (this.fetchTimer !== null) {
      clearTimeout(this.fetchTimer);
    }

    this.fetchTimer = setTimeout(() => {
      const tagList = this.hashtags.split(/\s+/).filter((tag) => tag.startsWith('#'));

      const From = this.dateRange.FromDate?.toISOString();
      const To = this.dateRange.ToDate?.toISOString();

      this.filtersChanged.emit({
        Category: this.selectedCategory !== EnumCategory.Unspecified ? this.selectedCategory : undefined,
        Hashtags: tagList.length > 0 ? tagList : undefined,
        PerformerID: this.selectedPerformer || undefined,
        From,
        To
      });
    }, 250);
  }
}