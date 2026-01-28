import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { UserService } from '@kwe/service/userService/user.service';
import { JournalService } from '@kwe/service/journalService/journal.service';
import { environment } from '@kwe/environments/environment';

/* =========================================================
   Interfaces
   ========================================================= */

export interface Article {
  ArticleID: string;
  ArticleUserID: string;
  ArticleTitle: string;
  ArticleBody: string;
  ArticleDate: string;
  ArticleCategory: EnumArticleCategory;
  ArticleHashtags: string[];
}

export interface ArticleExtended extends Article {
  ArticleUserName: string;
  ArticleJournalDesc: string;
  ArticleJournalBanner: string;
}

export interface ArticleResponse {
  Articles: ArticleExtended[];
}

/* =========================================================
   Service
   ========================================================= */

@Injectable({ providedIn: 'root' })
export class ArticleService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'articles_v1';

  private articlesSubject = new BehaviorSubject<ArticleExtended[]>([]);

  constructor(
    private http: HttpClient,
    private userService: UserService,
    private journalService: JournalService,
  ) {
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

  /* ---------- normalization ---------- */

  private normalize = (a: any): ArticleExtended => ({
    ArticleID: a.ArticleID ?? '',
    ArticleUserID: a.ArticleUserID ?? '',
    ArticleUserName: a.ArticleUserName ?? '',
    ArticleJournalDesc: a.ArticleJournalDesc ?? '',
    ArticleJournalBanner: a.ArticleJournalBanner ?? '',
    ArticleTitle: a.ArticleTitle ?? '',
    ArticleBody: a.ArticleBody ?? '',
    ArticleDate: a.ArticleDate ?? new Date().toISOString(),
    ArticleCategory: a.ArticleCategory ?? EnumArticleCategory.Unspecified,
    ArticleHashtags: Array.isArray(a.ArticleHashtags) ? a.ArticleHashtags : [],
  });

  /* ---------- state access ---------- */

  clearArticles(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.articlesSubject.next([]);
  }

  getCurrentArticles(): ArticleExtended[] {
    return this.articlesSubject.value;
  }

  getArticleByID(articleID: string): ArticleExtended | null {

    const articles = this.getCurrentArticles();

    const article = articles?.find((article) => article.ArticleID === articleID) ?? null;

    return article;

  }

  private mergeAndSet(incoming: ArticleExtended[]): void {
    const map = new Map<string, ArticleExtended>();

    [...this.articlesSubject.value, ...incoming].forEach(a =>
      map.set(a.ArticleID, a)
    );

    const merged = [...map.values()].sort(
      (a, b) =>
        new Date(b.ArticleDate).getTime() -
        new Date(a.ArticleDate).getTime()
    );

    this.persist(merged);
    this.articlesSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchArticleChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
    ArticleUserID?: string;
    ArticleCategory?: EnumArticleCategory;
    ArticleHashtags?: string[];
    ArticleFrom?: string;
    ArticleTo?: string;
  }): Observable<boolean> {

    let params = new HttpParams()
      .set('limit', options.limit.toString());

    if (options.lastID) params = params.set('lastID', options.lastID);
    if (options.direction) params = params.set('direction', options.direction);
    if (options.ArticleUserID) params = params.set('ArticleUserID', options.ArticleUserID);

    if (
      options.ArticleCategory &&
      options.ArticleCategory !== EnumArticleCategory.Unspecified
    ) {
      params = params.set(
        'ArticleCategory',
        options.ArticleCategory.replace(/[\s_]/g, '')
      );
    }

    options.ArticleHashtags?.forEach(tag =>
      tag.trim() && (params = params.append('ArticleHashtags', tag.trim()))
    );

    if (options.ArticleFrom)
      params = params.set('ArticleFrom', new Date(options.ArticleFrom).toISOString());

    if (options.ArticleTo)
      params = params.set('ArticleTo', new Date(options.ArticleTo).toISOString());

    return this.http
      .get<ArticleResponse>(`${this.endpoints.cerberus.baseV1}/articles/chunk`, { params })
      .pipe(
        map(res => Array.isArray(res) ? res : res.Articles),
        map(arr => arr.map(this.normalize)),
        tap(arr => {
          if (arr.length) this.mergeAndSet(arr);
        }),
        map(arr => arr.length > 0),
        catchError(() => of(false))
      );
  }

  postArticle(articleData: Article): Observable<any> {

    return this.http.post(`${environment.endpoints.cerberus.baseV1}/articles`, articleData);

  }
}


/* =========================================================
   Enum
   ========================================================= */

export enum EnumArticleCategory {
  Unspecified = 'Unspecified',
  RedDragonSociety = 'Red Dragon Society',
  PoliticalSci = 'Political Science',
  SocialSci = 'Social Science',
  Economics = 'Economics',
  DataSci = 'Data Science',
  Philosophy = 'Philosophy',
  Theology = 'Theology',
  Law = 'Law',
  History = 'History',
  Anthropology = 'Anthropology',
  Archeology = 'Archeology',
  Languages = 'Languages',
  Pedagogy = 'Pedagogy',
  Medicine = 'Medicine',
  Biology = 'Biology',
  Physics = 'Physics',
  Chemistry = 'Chemistry',
  Math = 'Math',
  Climatology = 'Climatology',
  Astronomy = 'Astronomy',
  MechanicalEng = 'Mechanical Engineering',
  ElectricalEng = 'Electrical Engineering',
  SoftwareEng = 'Software Engineering',
  Trades = 'Trades',
  Business = 'Business',
  Theater = 'Theater',
  FineArt = 'Fine Art',
  ArtHistory = 'Art History',
  Writting = 'Writting',
  Crafting = 'Crafting',
  Cooking = 'Cooking',
  Film = 'Film',
  TV = 'TV',
  Gaming = 'Gaming',
  Sports = 'Sports',
}
