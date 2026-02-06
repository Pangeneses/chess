import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  CatagoryEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  EntertainmentEnum,
  RedDragonSociety,
  HouseOfRedDragon,
  SubcategoryEnum,
  CategoryFilter,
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

  CatagoryEnum = CatagoryEnum;

  categoryOptions = Object.values(CatagoryEnum).map((value) => ({
    label: value,
    value: value,
  }));

  selectedCategory: CatagoryEnum = CatagoryEnum.Unspecified;

  private readonly subcategoryMapping: Record<CatagoryEnum, any> = {
    [CatagoryEnum.Unspecified]: null,
    [CatagoryEnum.News]: NewsEnum,
    [CatagoryEnum.Academia]: AcademiaEnum,
    [CatagoryEnum.Science]: ScienceEnum,
    [CatagoryEnum.Arts]: ArtsEnum,
    [CatagoryEnum.Entertainment]: EntertainmentEnum,
    [CatagoryEnum.RedDragonSociety]: RedDragonSociety,
    [CatagoryEnum.HouseOfRedDragon]: HouseOfRedDragon,
  };

  selectedSubcategory: SubcategoryEnum = NewsEnum.Unspecified;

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

  categoryTrackFN(index: number, category: { label: string; value: CatagoryEnum }): string {
    return category.value;
  }

  subcategoryTrackFN(index: number, subcategory: { label: string; value: SubcategoryEnum }): SubcategoryEnum {
    return subcategory.value;
  }

  onCategoryChange(): void {
    const enumType = this.subcategoryMapping[this.selectedCategory];

    if (enumType) {
      this.selectedSubcategory = enumType.Unspecified as SubcategoryEnum;
    }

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