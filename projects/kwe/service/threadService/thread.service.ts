import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { environment } from '@kwe/environments/environment';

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
import { Thread, ThreadExtended, ThreadResponse } from '../../types/threadTypes/thread.types';

@Injectable({ providedIn: 'root' })
export class ThreadService {
  private readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'thread_v1';

  private threadSubject = new BehaviorSubject<ThreadExtended[]>([]);
  readonly threads$ = this.threadSubject.asObservable();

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
        this.threadSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.threadSubject.next([]);
    }
  }

  private persist(list: ThreadExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearThreads(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.threadSubject.next([]);
  }

  getSnapshot(): ThreadExtended[] {
    return this.threadSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (d: any): ThreadExtended => ({
    ThreadID: d.ThreadID ?? '',
    ThreadUserID: d.ThreadUserID ?? '',
    ThreadUserName: d.ThreadUserName ?? '',
    ThreadUserAvatar: d.ThreadUserAvatar ?? '',
    ThreadTitle: d.ThreadTitle ?? '',
    ThreadBody: d.ThreadBody ?? '',
    ThreadPosts: Array.isArray(d.ThreadPosts) ? d.ThreadPosts : [],
    ThreadDate: d.ThreadDate ?? new Date().toISOString(),
    ThreadAccess: d.ThreadAccess ?? 0,
    ThreadCategory: d.ThreadCategory ?? CatagoryEnum.Unspecified,
    ThreadSubcategory:
      d.ThreadSubcategory &&
      (Object.values(NewsEnum).includes(d.ThreadSubcategory) ||
        Object.values(AcademiaEnum).includes(d.ThreadSubcategory) ||
        Object.values(ScienceEnum).includes(d.ThreadSubcategory) ||
        Object.values(ArtsEnum).includes(d.ThreadSubcategory) ||
        Object.values(EntertainmentEnum).includes(d.ThreadSubcategory) ||
        Object.values(RedDragonSociety).includes(d.ThreadSubcategory) ||
        Object.values(HouseOfRedDragon).includes(d.ThreadSubcategory))
        ? d.ThreadSubcategory
        : undefined,
    ThreadHashtags: Array.isArray(d.ThreadHashtags) ? d.ThreadHashtags : [],
    ThreadVisibility: true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearThreads();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: ThreadExtended[]): void {
    const map = new Map<string, ThreadExtended>();

    [...this.threadSubject.value, ...incoming].forEach((t) => map.set(t.ThreadID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.ThreadDate).getTime() - new Date(a.ThreadDate).getTime(),
    );

    this.persist(merged);
    this.threadSubject.next(merged);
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

    if (opts.cursor) params = params.set('lastID', opts.cursor);
    if (opts.direction) params = params.set('direction', opts.direction);

    const f = opts.filters ?? {};

    if (f.FilterUserID) params = params.set('FilterUserID', f.FilterUserID);

    if (f.FilterCategory && f.FilterCategory !== CatagoryEnum.Unspecified) {
      params = params.set('FilterCategory', f.FilterCategory.replace(/[\s_]/g, ''));
    }

    if (f.FilterSubcategory) {
      params = params.set('FilterSubcategory', f.FilterSubcategory.replace(/[\s_]/g, ''));
    }

    f.FilterHashtags?.forEach(
      (tag) => tag.trim() && (params = params.append('FilterHashtags', tag.trim())),
    );

    if (f.FilterFrom) {
      params = params.set('FilterFrom', f.FilterFrom);
    } else {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      params = params.set('FilterFrom', startOfDay.toISOString());
    }

    if (f.FilterTo) {
      params = params.set('FilterTo', f.FilterTo);
    } else {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      params = params.set('FilterTo', endOfDay.toISOString());
    }

    return this.http
      .get<ThreadResponse>(`${this.endpoints.cerberus.baseV1}/thread/chunk`, { params })
      .pipe(
        map((res) => res.Threads),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError(() => of(false)),
      );
  }

  /* ---------- single ---------- */

  getThreadByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.cerberus.baseV1}/thread/${id}`);
  }

  newThread(thread: Thread): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/thread`, thread);
  }
}
