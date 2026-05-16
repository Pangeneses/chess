import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  Input,
  OnDestroy,
  ViewChild,
  ChangeDetectorRef,
  HostListener,
  AfterViewInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription, takeUntil } from 'rxjs';

import { UserService } from 'src/app/service/user/user.service';
import { DocumentService } from 'src/app/service/document/document.service';

import { CalendarComponent } from '../calendar/calendar.component';
import { FooterComponent } from '../../site/footer/footer.component';
import { PassportComponent } from '../../passport/passport/passport.component';

import { InfoComponent } from '../info/info.component';
import { ListingsComponent } from '../../content/listings/listings.component';
import { ListingComponent } from '../../content/listing/listing.component';
import { ListedComponent } from '../../content/listed/listed.component';
import { DropdownComponent } from '../../utility/dropdown/dropdown.component';

import { environment } from 'src/app/environments/environment';

import {
  CategoryEnum,
  HighlightEnum,
  CoutureEnum,
  FashionEnum,
  FragranceEnum,
  JewelleryEnum,
  FurnitureEnum,
  MenuEnum,
} from 'src/app/types/enum/enum.types';
import { UserExtended } from 'src/app/types/user/user.types';
import { HtmlDocumentExtended } from 'src/app/types/document/document.types';

@Component({
  selector: 'app-component-site',
  imports: [
    CommonModule,
    FormsModule,
    ListingsComponent,
    ListedComponent,
    ListingComponent,
    DropdownComponent,
    CalendarComponent,
    FooterComponent,
    PassportComponent,
  ],
  templateUrl: './site.component.html',
  styleUrl: './site.component.scss',
})
export class SiteComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly AVATAR_REPO = environment.endpoints.authorize.public;
  readonly IMAGE_REPO = environment.endpoints.cerberus.public;

  backdropURL = this.IMAGE_REPO + '/backdrop.webp';
  avatarURL = this.AVATAR_REPO + '/59d0cdbe-f252-4bb2-a6c8-2a1925f6edd4.png';

  @ViewChild(InfoComponent) infoComponent!: InfoComponent;
  @ViewChild(DropdownComponent) dropdownComponent!: DropdownComponent;

  @ViewChild(ListingsComponent) listingsComponent!: ListingsComponent;
  @ViewChild(ListingComponent) listingComponent!: ListingComponent;
  @ViewChild(ListedComponent) listedComponent!: ListedComponent;

  @Input() CurrentUser: UserExtended | null = null;

  @Input() CurrentVendor: UserExtended | null = null;

  CurrentDocument: HtmlDocumentExtended | null = null;

  private destroy$ = new Subject<void>();

  private routedEvent: Subscription = new Subscription();

  isPassport = false;

  isRetained = false;
  isListings = true;
  isListed = false;
  isListing = false;

  platform = '';

  usersName = '';

  isInfo = true;
  isBio = false;
  isArtists = false;

  isCouture = false;
  isFashion = false;
  isFragrances = false;
  isJewellery = false;
  isFurniture = false;
  isMenu = false;

  m_from: Date = new Date();
  m_to: Date = new Date();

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

  constructor(
    private userService: UserService,
    private documentService: DocumentService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const user = this.userService.getCurrentUser();
    if (user) {
      this.CurrentUser = user;
      this.usersName = user.Username;
    }

    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navEntry.type === 'reload' && !sessionStorage.getItem('compose_intentional')) {
      sessionStorage.setItem('compose_intentional', '1');
    }

    this.userService.currentUser$.pipe(takeUntil(this.destroy$)).subscribe((user) => {
      this.CurrentUser = user;
      this.usersName = user?.Username ? user.Username : '';
      this.isPassport = false;
    });
  }

  ngAfterViewInit(): void {
    if (!this.userService.getCurrentUser()) {
      this.userService.loginUser('GuestUser', '').subscribe();
    }

    this.userService.getUserByID('69fe515232388241102dba12').subscribe((user) => {
      console.log(user);
      this.CurrentVendor = user;
      this.resetHeader();
      this.isCouture = true;
      this.selectedCategory = CategoryEnum.Couture;
      this.selectedSubcategory = this.getSubcategories()[0];
      this.dropdownComponent.selected = this.selectedSubcategory;
      this.listingsComponent.onSelected(
        this.CurrentVendor?.ID,
        this.selectedCategory,
        this.selectedSubcategory,
        this.m_from.toISOString(),
        this.m_to.toISOString(),
      );
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    event.preventDefault();
    sessionStorage.removeItem('site_intentional');
  }

  ngOnDestroy(): void {
    this.routedEvent.unsubscribe();
    this.destroy$.next();
    this.destroy$.complete();
  }

  onDateRangeUpdate(filters: { FromDate: Date; ToDate: Date }): void {
    this.m_from = filters.FromDate;
    this.m_to = filters.ToDate;
  }

  onPassport(): void {
    if (this.usersName !== 'guestuser') this.isPassport = true;
  }

  onClosePassport(): void {
    this.isPassport = false;
  }

  resetHeader(): void {
    this.isCouture = false;
    this.isFashion = false;
    this.isFragrances = false;
    this.isJewellery = false;
    this.isFurniture = false;
    this.isMenu = false;
  }

  onNavigate001(): void {
    this.resetHeader();
    this.isCouture = true;
    this.selectedCategory = CategoryEnum.Couture;
    this.selectedSubcategory = this.getSubcategories()[0];
    this.dropdownComponent.selected = this.selectedSubcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onNavigate002(): void {
    this.resetHeader();
    this.isFashion = true;
    this.selectedCategory = CategoryEnum.Fashion;
    this.selectedSubcategory = this.getSubcategories()[0];
    this.dropdownComponent.selected = this.selectedSubcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onNavigate003(): void {
    this.resetHeader();
    this.isFragrances = true;
    this.selectedCategory = CategoryEnum.Fragrance;
    this.selectedSubcategory = this.getSubcategories()[0];
    this.dropdownComponent.selected = this.selectedSubcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onNavigate004(): void {
    this.resetHeader();
    this.isJewellery = true;
    this.selectedCategory = CategoryEnum.Jewellery;
    this.selectedSubcategory = this.getSubcategories()[0];
    this.dropdownComponent.selected = this.selectedSubcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onNavigate005(): void {
    this.resetHeader();
    this.isFurniture = true;
    this.selectedCategory = CategoryEnum.Furniture;
    this.selectedSubcategory = this.getSubcategories()[0];
    this.dropdownComponent.selected = this.selectedSubcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onNavigate006(): void {
    this.resetHeader();
    this.isMenu = true;
    this.selectedCategory = CategoryEnum.Menu;
    this.selectedSubcategory = this.getSubcategories()[0];
    this.dropdownComponent.selected = this.selectedSubcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onSelectedChange(subcategory: string): void {
    this.selectedSubcategory = subcategory;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onListings() {
    this.isListings = true;
    this.isListed = false;
    this.isListing = false;
    this.isRetained = false;
    this.listingsComponent.onSelected(
      this.CurrentVendor?.ID,
      this.selectedCategory,
      this.selectedSubcategory,
      this.m_from.toISOString(),
      this.m_to.toISOString(),
    );
  }

  onListed(docID: string) {
    this.isListings = false;
    this.isRetained = true;
    this.documentService.getByID(docID).subscribe((doc) => {
      if (doc.userID === this.CurrentUser?.ID) {
        this.isListed = false;
        this.isListing = true;
        this.listingComponent.CurrentDoc = doc;
        this.listingComponent.buildPage();
      } else {
        this.isListed = true;
        this.isListing = false;
        this.listedComponent.CurrentDoc = doc;
        this.listedComponent.buildPage();
      }
    });
  }

  onListing() {
    this.isListings = false;
    this.isListed = false;
    this.isListing = true;
    this.isRetained = true;
  }

  nav(val: string): void {
    this.isInfo = false;
    this.isBio = false;
    this.isArtists = false;

    switch (val) {
      case 'info':
        this.isInfo = true;
        break;
      case 'bio':
        this.isBio = true;
        break;
      case 'artists':
        this.isArtists = true;
        break;
    }
  }
}
