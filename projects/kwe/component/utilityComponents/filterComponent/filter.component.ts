import { Component, EventEmitter, Output, OnInit, ViewEncapsulation } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormGroup } from '@angular/forms';

import { CalendarComponent } from '../calendarComponent/calendar.component';
import { UsersComponent } from '../../passportComponents/usersComponent/users.component';

import { UserService } from '../../../service/userService/user.service';

import { Filter } from '../../../types/filterTypes/filter.types';
import {
  RoleEnum,
  CatagoryEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  EntertainmentEnum,
  RedDragonSociety,
  HouseOfRedDragon
} from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-filter',
  imports: [CalendarComponent, UsersComponent, ReactiveFormsModule, FormsModule],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements OnInit {
  @Output() filtersChanged = new EventEmitter<Filter>();

  userForm: FormGroup | null = null;

  userRole: RoleEnum = RoleEnum.Unauthorized;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((userForm) => {
      this.userForm = userForm;

      if (userForm) {
        this.userRole = userForm.get('Role')?.value || RoleEnum.Unauthorized;
      } else {
        this.userRole = RoleEnum.Unauthorized;
        console.log('No user logged in');
      }
    });
  }

  /*******************************************/

  CatagoryEnum = CatagoryEnum;
  categoryOptions = Object.values(CatagoryEnum).map((value) => ({
    label: value,
    value: value,
  }));
  selectedCategory: CatagoryEnum = CatagoryEnum.Unspecified;

  categoryTrackFN(index: number, category: { label: string; value: CatagoryEnum }): string {
    return category.value;
  }

  onCategoryChange(category: CatagoryEnum) {
    this.selectedCategory = category;

    this.fetchThread();
  }

  /*******************************************/

  NewsEnum = NewsEnum;
  newsOptions = Object.values(NewsEnum).map((value) => ({
    label: value,
    value: value,
  }));
  selectedNewsCategory: NewsEnum = NewsEnum.Unspecified;

  newsCategoryTrackFN(index: number, newsCategory: { label: string; value: NewsEnum }): string {
    return newsCategory.value;
  }

  onNewsCategoryChange(newsCategory: NewsEnum) {
    this.selectedNewsCategory = newsCategory;

    this.fetchThread();
  }

  /*******************************************/

  AcademiaEnum = AcademiaEnum;
  academiaOptions = Object.values(AcademiaEnum).map((value) => ({
    label: value,
    value: value,
  }));
  selectedAcademiaCategory: AcademiaEnum = AcademiaEnum.Unspecified;

  academiaCategoryTrackFN(
    index: number,
    academiaCategory: { label: string; value: AcademiaEnum },
  ): string {
    return academiaCategory.value;
  }

  onAcademiaCategoryChange(academiaCategory: AcademiaEnum) {
    this.selectedAcademiaCategory = academiaCategory;

    this.fetchThread();
  }

  /*******************************************/

  ScienceEnum = ScienceEnum;
  scienceOptions = Object.values(ScienceEnum).map((value) => ({
    label: value,
    value: value,
  }));
  selectedScienceCategory: ScienceEnum = ScienceEnum.Unspecified;

  scienceCategoryTrackFN(
    index: number,
    scienceCategory: { label: string; value: ScienceEnum },
  ): string {
    return scienceCategory.value;
  }

  onScienceCategoryChange(scienceCategory: ScienceEnum) {
    this.selectedScienceCategory = scienceCategory;

    this.fetchThread();
  }

  /*******************************************/

  ArtsEnum = ArtsEnum;
  artsOptions = Object.values(ArtsEnum).map((value) => ({
    label: value,
    value: value,
  }));
  selectedArtsCategory: ArtsEnum = ArtsEnum.Unspecified;

  artsCategoryTrackFN(index: number, artsCategory: { label: string; value: ArtsEnum }): string {
    return artsCategory.value;
  }

  onArtsCategoryChange(artsCategory: ArtsEnum) {
    this.selectedArtsCategory = artsCategory;

    this.fetchThread();
  }

  /*******************************************/

  EntertainmentEnum = EntertainmentEnum;
  entertainmentOptions = Object.values(EntertainmentEnum).map((value) => ({
    label: value,
    value: value,
  }));
  selectedEntertainmentCategory: EntertainmentEnum = EntertainmentEnum.Unspecified;

  entertainmentCategoryTrackFN(
    index: number,
    entertainmentCategory: { label: string; value: EntertainmentEnum },
  ): string {
    return entertainmentCategory.value;
  }

  onEntertainmentCategoryChange(entertainmentCategory: EntertainmentEnum) {
    this.selectedEntertainmentCategory = entertainmentCategory;

    this.fetchThread();
  }

  /*******************************************/

  RedDragonSociety = RedDragonSociety;
  redsOptions = Object.values(RedDragonSociety).map((value) => ({
    label: value,
    value: value,
  }));
  selectedRedsCategory: RedDragonSociety = RedDragonSociety.Unspecified;

  redsCategoryTrackFN(
    index: number,
    redsCategory: { label: string; value: RedDragonSociety },
  ): string {
    return redsCategory.value;
  }

  onRedDragonSocietyCategoryChange(redsCategory: RedDragonSociety) {
    this.selectedRedsCategory = redsCategory;

    this.fetchThread();
  }

  /*******************************************/

  HouseOfRedDragon = HouseOfRedDragon;
  hordOptions = Object.values(HouseOfRedDragon).map((value) => ({
    label: value,
    value: value,
  }));
  selectedHordCategory: HouseOfRedDragon = HouseOfRedDragon.Unspecified;

  hordCategoryTrackFN(
    index: number,
    hordCategory: { label: string; value: HouseOfRedDragon },
  ): string {
    return hordCategory.value;
  }

  onHouseOfRedDragonCategoryChange(hordCategory: HouseOfRedDragon) {
    this.selectedHordCategory = hordCategory;

    this.fetchThread();
  }

  /*******************************************/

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
        FilterCategory:
          this.selectedCategory !== CatagoryEnum.Unspecified ? this.selectedCategory : undefined,
        FilterHashtag: tagList.length > 0 ? tagList : undefined,
        FilterUserID: this.selectedUser || undefined,
        FilterFrom: this.dateRange.FromDate?.toISOString(),
        FilterTo: this.dateRange.ToDate?.toISOString(),
      });
    }, 250);
  }
}
