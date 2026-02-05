import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  CatagoryEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  EntertainmentEnum,
  RedDragonSociety,
  HouseOfRedDragon,
} from '../../types/enumTypes/enum.types';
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
    ShopUserName: d.ShopUserName ?? '',
    ShopUserAvatar: d.ShopUserAvatar ?? '',
    ShopUserBio: d.ShopUserBio ?? '',
    ShopTitle: d.ShopTitle ?? '',
    ShopPlot: d.ShopBody ?? '',
    ShopDate: d.ShopDate ?? new Date().toISOString(),
    ShopAccess: d.ShopAccess ?? 0,
    ShopThumbnail: d.ShopThumbnail ?? undefined,
    ShopDuration: d.ShopDuration ?? undefined,
    ShopCategory: d.ShopCategory ?? CatagoryEnum.Unspecified,
    ShopSubcategory:
      d.ShopSubcategory &&
      (Object.values(NewsEnum).includes(d.ShopSubcategory) ||
        Object.values(AcademiaEnum).includes(d.ShopSubcategory) ||
        Object.values(ScienceEnum).includes(d.ShopSubcategory) ||
        Object.values(ArtsEnum).includes(d.ShopSubcategory) ||
        Object.values(EntertainmentEnum).includes(d.ShopSubcategory) ||
        Object.values(RedDragonSociety).includes(d.ShopSubcategory) ||
        Object.values(HouseOfRedDragon).includes(d.ShopSubcategory))
        ? d.ShopSubcategory
        : undefined,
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

  fetchChunk(opts: {
    limit: number;
    cursor?: string;
    direction?: 'up' | 'down';
    filters?: {
      FilterUserID?: string;
      FilterCategory?: CatagoryEnum;
      FilterSubcategory?:
        | NewsEnum
        | AcademiaEnum
        | ScienceEnum
        | ArtsEnum
        | EntertainmentEnum
        | RedDragonSociety
        | HouseOfRedDragon;
      FilterHashtags?: string[];
      FilterFrom?: string;
      FilterTo?: string;
    };
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', opts.limit.toString());

    if (opts.cursor) {
      params = params.set('cursor', opts.cursor);
    }

    if (opts.direction) {
      params = params.set('direction', opts.direction);
    }

    if (opts.filters) {
      const f = opts.filters;

      if (f.FilterCategory) {
        params = params.set('ShopCategory', f.FilterCategory.replace(/[\s_]/g, ''));
      }

      if (f.FilterSubcategory) {
        params = params.set('ShopSubcategory', f.FilterSubcategory.replace(/[\s_]/g, ''));
      }

      if (f.FilterHashtags && f.FilterHashtags.length > 0) {
        params = params.set('ShopHashtags', f.FilterHashtags.join(','));
      }

      if (f.FilterUserID) {
        params = params.set('ShopUserID', f.FilterUserID);
      }

      if (f.FilterFrom) {
        params = params.set('FilterFrom', new Date(f.FilterFrom).toISOString());
      }

      if (f.FilterTo) {
        params = params.set('FilterTo', new Date(f.FilterTo).toISOString());
      }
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
