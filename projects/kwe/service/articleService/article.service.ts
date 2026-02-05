import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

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
import { Article, ArticleExtended, ArticleResponse } from '../../types/articleTypes/article.types';

@Injectable({ providedIn: 'root' })
export class ArticleService {
  readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'articles_v1';

  private articlesSubject = new BehaviorSubject<ArticleExtended[]>([]);
  readonly articles$ = this.articlesSubject.asObservable();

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
        this.articlesSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.articlesSubject.next([]);
    }
  }

  private persist(list: ArticleExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearArticles(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.articlesSubject.next([]);
  }

  getArticles(): ArticleExtended[] {
    return this.articlesSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (a: any): ArticleExtended => ({
    ArticleID: a.ArticleID ?? '',
    ArticleUserID: a.ArticleUserID ?? '',
    ArticleUsername: a.ArticleUsername ?? '',
    ArticleJournalDesc: a.ArticleJournalDesc ?? '',
    ArticleJournalBanner: a.ArticleJournalBanner ?? '',
    ArticleTitle: a.ArticleTitle ?? '',
    ArticleBody: a.ArticleBody ?? '',
    ArticleDate: a.ArticleDate ?? new Date().toISOString(),
    ArticleCategory: a.ArticleCategory ?? CatagoryEnum.Unspecified,
    ArticleSubcategory:
      a.ArticleSubcategory &&
      (Object.values(NewsEnum).includes(a.ArticleSubcategory) ||
        Object.values(AcademiaEnum).includes(a.ArticleSubcategory) ||
        Object.values(ScienceEnum).includes(a.ArticleSubcategory) ||
        Object.values(ArtsEnum).includes(a.ArticleSubcategory) ||
        Object.values(EntertainmentEnum).includes(a.ArticleSubcategory) ||
        Object.values(RedDragonSociety).includes(a.ArticleSubcategory) ||
        Object.values(HouseOfRedDragon).includes(a.ArticleSubcategory))
        ? a.ArticleSubcategory
        : undefined,
    ArticleHashtags: Array.isArray(a.ArticleHashtags) ? a.ArticleHashtags : [],
    ArticleVisibility: true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearArticles();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: ArticleExtended[]): void {
    const map = new Map<string, ArticleExtended>();

    [...this.articlesSubject.value, ...incoming].forEach((a) => map.set(a.ArticleID, a));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.ArticleDate).getTime() - new Date(a.ArticleDate).getTime(),
    );

    this.persist(merged);
    this.articlesSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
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
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', options.limit.toString());

    if (options.lastID) params = params.set('lastID', options.lastID);
    if (options.direction) params = params.set('direction', options.direction);
    if (options.FilterUserID) params = params.set('ArticleUserID', options.FilterUserID);

    if (options.FilterCategory && options.FilterCategory !== CatagoryEnum.Unspecified) {
      params = params.set('ArticleCategory', options.FilterCategory.replace(/[\s_]/g, ''));
    }

    if (options.FilterSubcategory) {
      params = params.set('ArticleSubcategory', options.FilterSubcategory.replace(/[\s_]/g, ''));
    }

    options.FilterHashtags?.forEach(
      (tag) => tag.trim() && (params = params.append('ArticleHashtags', tag.trim())),
    );

    if (options.FilterFrom) {
      params = params.set('FilterFrom', new Date(options.FilterFrom).toISOString());
    } else {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      params = params.set('FilterFrom', startOfDay.toISOString());
    }

    if (options.FilterTo) {
      params = params.set('FilterTo', new Date(options.FilterTo).toISOString());
    } else {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      params = params.set('FilterTo', endOfDay.toISOString());
    }

    return this.http
      .get<ArticleResponse>(`${this.endpoints.cerberus.baseV1}/article/chunk`, { params })
      .pipe(
        map((res) => res.Articles),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError(() => of(false)),
      );
  }

  /* ---------- single ---------- */

  getArticleByID(id: string): ArticleExtended | null {
    const currentArticles = this.articlesSubject.value;

    const article = currentArticles.find((article) => article.ArticleID === id);

    return article ?? null;
  }

  postArticle(articleData: Article): Observable<any> {
    return this.http.post(`${environment.endpoints.cerberus.baseV1}/article`, articleData);
  }
}
