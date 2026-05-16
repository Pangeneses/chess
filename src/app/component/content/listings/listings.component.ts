import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Component,
  OnInit,
  Input,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
  Output,
  EventEmitter,
  ChangeDetectorRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of, Subject, takeUntil } from 'rxjs';

import { UserService } from 'src/app/service/user/user.service';
import { DocumentService } from 'src/app/service/document/document.service';

import { environment } from 'src/app/environments/environment';

import { UserExtended } from 'src/app/types/user/user.types';
import { HtmlDocumentExtended } from 'src/app/types/document/document.types';
import { CategoryEnum, RoleEnum } from 'src/app/types/enum/enum.types';

@Component({
  selector: 'app-component-listings',
  imports: [CommonModule, FormsModule],
  templateUrl: './listings.component.html',
  styleUrl: './listings.component.scss',
})
export class ListingsComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  readonly IMAGE_REPO: string = environment.endpoints.cerberus.public;

  @Output() notify = new EventEmitter<void>();
  @Output() listed = new EventEmitter<string>();

  @Input() CurrentUser: UserExtended | null = null;

  private destroy$ = new Subject<void>();

  RoleEnum = RoleEnum;

  platform: string = '';
  userRole = RoleEnum.Guest;

  CurrentDocs: HtmlDocumentExtended[] = [];

  category = '';
  subcategory = '';

  constructor(
    private userService: UserService,
    private documentService: DocumentService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.pipe(takeUntil(this.destroy$)).subscribe((user) => {
      this.CurrentUser = user;
      if (this.CurrentUser) {
        this.userRole = this.CurrentUser.Role;
      }
    });
  }

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onNew(): void {
    this.notify.emit();
  }

  onSelected(
    CurrentVendor: string | undefined,
    category: string,
    subcategory: string,
    from: string,
    to: string,
  ): void {
    console.log(CurrentVendor, category, subcategory, from, to);

    this.category = category;
    this.subcategory = subcategory;

    const fetch$ = this.documentService.fetch(
      CurrentVendor,
      false,
      category as CategoryEnum,
      subcategory,
      from,
      to,
    );

    const drafts$ = this.CurrentUser
      ? this.documentService.drafts(
          this.CurrentUser.ID,
          false,
          category as CategoryEnum,
          subcategory,
          from,
          to,
        )
      : of([]);

    forkJoin([fetch$, drafts$]).subscribe(([fetchedDocs, draftDocs]) => {
      console.log(fetchedDocs, draftDocs);
      this.CurrentDocs = [...fetchedDocs, ...draftDocs];
      this.cdr.detectChanges();
    });
  }

  onListed(docID: string): void {
    this.listed.emit(docID);
  }
}
