import { Component, EventEmitter, Output, OnInit, ViewEncapsulation } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { CalendarComponent } from '@kwe/component/calendarComponent/calendar.component';

import { EnumCategory } from '../../types/catagoryTypes/catagory.types';
import { VideoFilters } from 'src/app/types/videoTypes/video.types';

@Component({
  selector: 'app-component-vnav',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    CalendarComponent
  ],
  templateUrl: './vnav.component.html',
  styleUrls: ['./vnav.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class VNavComponent implements OnInit {

  @Output() filtersChanged = new EventEmitter<VideoFilters>();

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
    this.fetchVideos();
  }

  hashtags = '';

  formatHashtags() {
    this.hashtags = this.hashtags
      .split(/\s+/)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .map((tag) => tag.replace(/[^#a-zA-Z0-9]/g, ''))
      .join(' ');

    this.fetchVideos();
  }

  selectedPerformer = '';

  onSelectedPerformerChange(performerID: string): void {
    this.selectedPerformer = performerID;
    this.fetchVideos();
  }

  selectedAccessTier: number = 0;
  accessTierOptions = [
    { label: 'All Tiers', value: 0 },
    { label: 'Free', value: 1 },
    { label: 'Tier 2', value: 2 },
    { label: 'Tier 3', value: 3 },
    { label: 'Tier 4', value: 4 },
    { label: 'Premium', value: 5 },
  ];

  accessTierTrackFN(index: number, tier: { label: string; value: number }): number {
    return tier.value;
  }

  onAccessTierChange() {
    this.fetchVideos();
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
    this.fetchVideos();
  }

  private fetchTimer: ReturnType<typeof setTimeout> | null = null;

  fetchVideos() {
    if (this.fetchTimer !== null) {
      clearTimeout(this.fetchTimer);
    }

    this.fetchTimer = setTimeout(() => {
      const tagList = this.hashtags.split(/\s+/).filter((tag) => tag.startsWith('#'));
      const VideoFrom = this.dateRange.FromDate?.toISOString();
      const VideoTo = this.dateRange.ToDate?.toISOString();

      const filters: VideoFilters = {
        VideoCategory: this.selectedCategory,
        VideoHashtag: tagList.length > 0 ? tagList : undefined,
        VideoPerformerID: this.selectedPerformer,
        VideoFrom: VideoFrom,
        VideoTo: VideoTo
      }

      this.filtersChanged.emit(filters);

    }, 250);
  }
}