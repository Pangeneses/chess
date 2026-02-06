import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { CalendarComponent } from '../calendarComponent/calendar.component';
import { UsersComponent } from '../../passportComponents/usersComponent/users.component';

import { UserService } from '../../../service/userService/user.service';

import { CategoryComponent } from '../categoryComponent/category.component';
import { Filter } from '../../../types/filterTypes/filter.types';
import {
  RoleEnum,
  CategoryFilter,
  CategoryEnum,
  UnspecifiedEnum,
} from '../../../types/enumTypes/enum.types';
import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-filter',
  imports: [FormsModule, CalendarComponent, CategoryComponent, UsersComponent],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements OnInit {
  @Output() filtersChanged = new EventEmitter<Filter>();

  CurrentUser: UserExtended | null = null;

  userRole: RoleEnum = RoleEnum.Unauthorized;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }

      this.userRole = this.CurrentUser?.Role || RoleEnum.Unauthorized;
    });
  }

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Unspecified,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  onCategoryChanged(filter: CategoryFilter): void {
    this.categoryFilter = filter;

    this.fetchThread();
  }

  hashtags = '';

  formatHashtags() {
    this.hashtags = this.hashtags
      .split(/\s+/)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .map((tag) => tag.replace(/[^#a-zA-Z0-9]/g, ''))
      .join(' ');

    this.fetchThread();
  }

  selectedUser = '';

  onSelectedUserChange(user: string): void {
    this.selectedUser = user;

    this.fetchThread();
  }

  dateRange: { FromDate: Date | null; ToDate: Date | null } = {
    FromDate: null,
    ToDate: null,
  };

  onDateRangeUpdate(filters: { FromDate: Date; ToDate: Date }): void {
    this.dateRange.FromDate = filters.FromDate;

    this.dateRange.ToDate = filters.ToDate;

    this.fetchThread();
  }

  private fetchTimer: ReturnType<typeof setTimeout> | null = null;

  fetchThread() {
    if (this.fetchTimer !== null) {
      clearTimeout(this.fetchTimer);
    }

    this.fetchTimer = setTimeout(() => {
      const tagList = this.hashtags.split(/\s+/).filter((tag) => tag.startsWith('#'));

      this.filtersChanged.emit({
        FilterCategory: this?.categoryFilter
          ? this.categoryFilter
          : { category: CategoryEnum.Unspecified, subcategory: UnspecifiedEnum.Unspecified },
        FilterHashtag: tagList.length > 0 ? tagList : undefined,
        FilterUserID: this.selectedUser || undefined,
        FilterFrom: this.dateRange.FromDate?.toISOString(),
        FilterTo: this.dateRange.ToDate?.toISOString(),
      });
    }, 250);
  }
}
