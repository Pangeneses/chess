import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { ShopService } from '../../../service/shopService/shop.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { ShopExtended } from '../../../types/shopTypes/shop.types';

@Component({
  selector: 'app-component-vendors',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './vendors.component.html',
  styleUrl: './vendors.component.scss',
})
export class VendorsComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  shopChunk: ShopExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private shopService: ShopService,
  ) {
    this.shopService.shops$.subscribe((list) => {
      this.shopChunk = list;
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.fetch(this.filtered, undefined, undefined);
  }

  get lastCursor(): string | undefined {
    return this.shopChunk.length ? (this.shopChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.shopChunk.length ? (this.shopChunk.at(0) as any)?._id : undefined;
  }

  shopTrackFN(_: number, shop: ShopExtended): string {
    return shop.ShopID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  filtered: Filter | undefined = undefined;

  onFiltersChanged(filters: Filter): void {
    this.shopService.clearShops();

    this.filtered = filters;

    this.fetch(this.filtered, undefined, 'down');
  }

  loadOlder(): void {
    if (!this.hasMoreUp) return;

    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  private fetch(filter: Filter | undefined, lastID?: string, direction?: 'up' | 'down'): void {
    this.isLoading = true;

    this.shopService
      .fetchChunk({
        limit: this.limit,
        lastID,
        direction,
        filter,
      })
      .subscribe({
        next: (hasMore) => {
          if (direction === 'up') {
            this.hasMoreUp = hasMore;
          } else {
            this.hasMoreDown = hasMore;
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Shop fetch failed:', err);
          if (direction === 'up') {
            this.hasMoreUp = false;
          } else {
            this.hasMoreDown = false;
          }
          this.isLoading = false;
        },
      });
  }

  buyItem(shopID: string): void {
    const shop = this.shopChunk.find((t) => t.ShopID === shopID);
    if (shop) {
      this.router.navigate(['/shop'], { state: { shop } });
    }
  }
}
