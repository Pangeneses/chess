import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  CategoryEnum,
  UnspecifiedEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  MusicEnum,
  EntertainmentEnum,
  ArtistEnum,
  ShopEnum,
  ReDS,
  HoRD,
  SubcategoryEnum,
  CategoryFilter
} from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-category',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './category.component.html',
  styleUrls: ['./category.component.scss'],
})
export class CategoryComponent {
  @Output() categoryChanged = new EventEmitter<CategoryFilter>();

  CategoryEnum = CategoryEnum;

  constructor(
    private router: Router,
  ) {
    if (this.isProducePage) {
      this.selectedCategory = CategoryEnum.Music;
    }
  }

  get isProducePage(): boolean {
    return this.router.url === '/produce';
  }

  categoryOptions = Object.values(CategoryEnum).map((value) => ({
    label: value,
    value: value,
  }));

  selectedCategory: CategoryEnum = CategoryEnum.Unspecified;

  private readonly subcategoryMapping: Record<CategoryEnum, any> = {
    [CategoryEnum.Unspecified]: UnspecifiedEnum,
    [CategoryEnum.News]: NewsEnum,
    [CategoryEnum.Academia]: AcademiaEnum,
    [CategoryEnum.Science]: ScienceEnum,
    [CategoryEnum.Arts]: ArtsEnum,
    [CategoryEnum.Music]: MusicEnum,
    [CategoryEnum.Entertainment]: EntertainmentEnum,
    [CategoryEnum.Artist]: ArtistEnum,
    [CategoryEnum.Shop]: ShopEnum,
    [CategoryEnum.ReDS]: ReDS,
    [CategoryEnum.HoRD]: HoRD,
  };

  selectedSubcategory: SubcategoryEnum = UnspecifiedEnum.Unspecified;

  get currentSubcategoryOptions(): { label: string; value: SubcategoryEnum }[] {
    const enumType = this.subcategoryMapping[this.selectedCategory];

    if (!enumType) {
      return [];
    }

    return Object.values(enumType).map((value) => ({
      label: value as string,
      value: value as SubcategoryEnum,
    }));
  }

  categoryTrackFN(index: number, category: { label: string; value: CategoryEnum }): string {
    return category.value;
  }

  subcategoryTrackFN(
    index: number,
    subcategory: { label: string; value: SubcategoryEnum },
  ): SubcategoryEnum {
    return subcategory.value;
  }

  onCategoryChange(): void {
    const enumType = this.subcategoryMapping[this.selectedCategory];

    if (enumType) {
      this.selectedSubcategory = enumType.Unspecified as SubcategoryEnum;
    }

    console.log(enumType);

    this.emitChange();
  }

  onSubcategoryChange(): void {
    this.emitChange();
  }

  private emitChange(): void {
    this.categoryChanged.emit({
      category: this.selectedCategory,
      subcategory: this.selectedSubcategory,
    });
  }
}
