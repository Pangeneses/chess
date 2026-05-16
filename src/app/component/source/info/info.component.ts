import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';

import { DropdownComponent } from '../../utility/dropdown/dropdown.component';

import { DocumentService } from 'src/app/service/document/document.service';

import {
  CategoryEnum,
  CategoryFilter,
  CoutureEnum,
  FashionEnum,
  FragranceEnum,
  FurnitureEnum,
  HighlightEnum,
  JewelleryEnum,
  MenuEnum,
  SubcategoryEnum,
} from 'src/app/types/enum/enum.types';

@Component({
  selector: 'app-component-info',
  imports: [CommonModule, FormsModule, DropdownComponent],
  templateUrl: './info.component.html',
  styleUrl: './info.component.scss',
})
export class InfoComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();

  m_desc = '';

  m_title = '';

  categories = Object.values(CategoryEnum);

  selectedCategory = CategoryEnum.Highlight;
  selectedSubcategory = '';

  getSubcategories(): string[] {
    switch (this.selectedCategory) {
      case CategoryEnum.Highlight:
        return Object.values(HighlightEnum);
      case CategoryEnum.Couture:
        return Object.values(CoutureEnum);
      case CategoryEnum.Fashion:
        return Object.values(FashionEnum);
      case CategoryEnum.Fragrance:
        return Object.values(FragranceEnum);
      case CategoryEnum.Jewellery:
        return Object.values(JewelleryEnum);
      case CategoryEnum.Furniture:
        return Object.values(FurnitureEnum);
      case CategoryEnum.Menu:
        return Object.values(MenuEnum);
      default:
        return [];
    }
  }

  constructor(private documentService: DocumentService) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  info(): string {
    return this.m_desc;
  }

  title(): string {
    return this.m_title;
  }

  filter(): CategoryFilter {
    return {
      category: this.selectedCategory,
      subcategory: this.selectedSubcategory as SubcategoryEnum,
    };
  }

  load(id: string) {
    this.documentService.getByID(id).subscribe((doc) => {
      this.m_desc = doc.info;
      this.m_title = doc.title;
      this.selectedCategory = doc.category as CategoryEnum;
      this.selectedSubcategory = doc.subcategory as string;
    });
  }
}
