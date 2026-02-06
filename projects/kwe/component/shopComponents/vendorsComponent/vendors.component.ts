import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { ShopService } from '../../../service/shopService/shop.service'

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
  hasMore = true;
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
    this.fetch();
  }

  get lastCursor(): string | undefined {
    return this.shopChunk.at(-1)?.ShopID;
  }

  get firstCursor(): string | undefined {
    return this.shopChunk.at(0)?.ShopID;
  }

  shopTrackFN(_: number, shop: ShopExtended): string {
    return shop.ShopID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: Filter): void {
    const key = JSON.stringify(filters);
    this.hasMore = true;

    this.shopService.resetForFilters(key);
    this.fetch(this.lastCursor, 'down', filters);
  }

  loadOlder(): void {
    if (this.isLoading || !this.hasMore) return;
    this.fetch(this.lastCursor, 'down', undefined);
  }

  loadNewer(): void {
    if (this.isLoading) return;
    this.fetch(this.lastCursor, 'up', undefined);
  }

  private fetch(
    lastID?: string, 
    direction?: 'up' | 'down', 
    filter?: Filter): void {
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
          this.hasMore = hasMore;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Stream fetch failed:', err);
          this.isLoading = false;
          this.hasMore = false;
        },
      });
  }

  buyItem(shopID: string): void {
    const shop = this.shopChunk.find((v) => v.ShopID === shopID);
    if (shop) {
      this.router.navigate(['/shop'], { state: { shop } });
    }
  }
}
