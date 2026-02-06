import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import { Shop, ShopExtended, ShopsResponse } from '../../types/shopTypes/shop.types';

@Injectable({ providedIn: 'root' })
export class ShopService {
  private readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'shop_v1';

  private shopsSubject = new BehaviorSubject<ShopExtended[]>([]);
  readonly shops$ = this.shopsSubject.asObservable();

  private activeFilterKey = '';

  constructor(private http: HttpClient) {
    this.restore();
  }

  /* ---------- persistence ---------- */

  private restore(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.shopsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.shopsSubject.next([]);
    }
  }

  private persist(list: ShopExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearShops(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.shopsSubject.next([]);
  }

  getShops(): ShopExtended[] {
    return this.shopsSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (d: any): ShopExtended => ({
    ShopID: d.ShopID ?? '',
    ShopUserID: d.ShopUserID ?? '',
    ShopUsername: d.ShopUsername ?? '',
    ShopUserAvatar: d.ShopUserAvatar ?? '',
    ShopUserBio: d.ShopUserBio ?? '',
    ShopTitle: d.ShopTitle ?? '',
    ShopPlot: d.ShopBody ?? '',
    ShopDate: d.ShopDate ?? new Date().toISOString(),
    ShopAccess: d.ShopAccess ?? 0,
    ShopThumbnail: d.ShopThumbnail ?? undefined,
    ShopDuration: d.ShopDuration ?? undefined,
    ShopCategory: d.ShopCategory ?? { category: CategoryEnum.Unspecified, subcategory: UnspecifiedEnum.Unspecified },
    ShopHashtags: Array.isArray(d.ShopHashtags) ? d.ShopHashtags : [],
    ShopVisibility: true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearShops();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: ShopExtended[]): void {
    const map = new Map<string, ShopExtended>();

    [...this.shopsSubject.value, ...incoming].forEach((t) => map.set(t.ShopID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.ShopDate).getTime() - new Date(a.ShopDate).getTime(),
    );

    this.persist(merged);
    this.shopsSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
    filter: Filter | undefined;
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', options.limit.toString());

    if (options.lastID) params = params.set('lastID', options.lastID);
    if (options.direction) params = params.set('direction', options.direction);
    if (options.filter?.FilterUserID) params = params.set('FilterUserID', options.filter.FilterUserID);

    if (options.filter?.FilterCategory && options.filter?.FilterCategory.category !== CategoryEnum.Unspecified) {
      params = params.set('FilterCategory', options.filter.FilterCategory.category.replace(/[\s_]/g, ''));
    }

    if (
      options.filter?.FilterCategory &&
      options.filter?.FilterCategory.subcategory !== UnspecifiedEnum.Unspecified
    ) {
      params = params.set(
        'FilterSubcategory',
        options.filter.FilterCategory.subcategory.replace(/[\s_]/g, ''),
      );
    }

    options.filter?.FilterHashtag?.forEach(
      (tag) => tag.trim() && (params = params.append('FilterHashtags', tag.trim())),
    );

    if (options.filter?.FilterFrom) {
      params = params.set('FilterFrom', options.filter.FilterFrom);
    } else {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      params = params.set('FilterFrom', startOfDay.toISOString());
    }

    if (options.filter?.FilterTo) {
      params = params.set('FilterTo', options.filter.FilterTo);
    } else {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      params = params.set('FilterTo', endOfDay.toISOString());
    }

    return this.http
      .get<ShopsResponse>(`${this.endpoints.cerberus.baseV1}/shop/chunk`, { params })
      .pipe(
        map((res) => res.Shops),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError(() => of(false)),
      );
  }

  /* ---------- single ---------- */

  getShopByID(id: string): Observable<ShopExtended> {
    return this.http
      .get<any>(`${this.endpoints.cerberus.baseV1}/shop/${id}`)
      .pipe(map((res) => res.Shop ?? res));
  }

  newShop(shop: Shop): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/shop`, shop);
  }

  updateShop(id: string, updates: Partial<Shop>): Observable<Shop> {
    return this.http
      .put<any>(`${this.endpoints.cerberus.baseV1}/shop/${id}`, updates)
      .pipe(map((res) => res.Shop ?? res));
  }

  patchShop(id: string, updates: Partial<Shop>): Observable<Shop> {
    return this.http
      .patch<any>(`${this.endpoints.cerberus.baseV1}/shop/${id}`, updates)
      .pipe(map((res) => res.Shop ?? res));
  }

  deleteShop(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.cerberus.baseV1}/shop/${id}`);
  }
}
