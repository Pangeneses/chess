import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import { Thread, ThreadExtended, ThreadsResponse } from '../../types/threadTypes/thread.types';

@Injectable({ providedIn: 'root' })
export class ThreadService {
  readonly THREAD_API = environment.endpoints.cerberus.baseV1 + '/thread';

  private readonly STORAGE_KEY = 'thread_v1';

  private threadsSubject = new BehaviorSubject<ThreadExtended[]>([]);
  readonly threads$ = this.threadsSubject.asObservable();

  private activeFilterKey = '';

  constructor(private http: HttpClient) {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.threadsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.threadsSubject.next([]);
    }
  }

  /* ---------- persistence ---------- */

  private persist(list: ThreadExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearThreads(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.threadsSubject.next([]);
  }

  getThreads(): ThreadExtended[] {
    return this.threadsSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (d: any): ThreadExtended => ({
    ThreadID: d.ThreadID ?? '',
    ThreadUserID: d.ThreadUserID ?? '',
    ThreadUsername: d.ThreadUsername ?? '',
    ThreadAvatar: d.ThreadAvatar ?? '',
    ThreadTitle: d.ThreadTitle ?? '',
    ThreadBody: d.ThreadBody ?? '',
    ThreadPosts: Array.isArray(d.ThreadPosts) ? d.ThreadPosts : [],
    ThreadDate: d.ThreadDate ?? new Date().toISOString(),
    ThreadAccess: d.ThreadAccess ?? 0,
    ThreadCategory: d.ThreadCategory ?? {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },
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

    [...this.threadsSubject.value, ...incoming].forEach((t) => map.set(t.ThreadID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.ThreadDate).getTime() - new Date(a.ThreadDate).getTime(),
    );

    this.persist(merged);
    this.threadsSubject.next(merged);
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
    if (options.filter?.FilterUserID)
      params = params.set('FilterUserID', options.filter.FilterUserID);

    if (
      options.filter?.FilterCategory &&
      options.filter?.FilterCategory.category !== CategoryEnum.Unspecified
    ) {
      params = params.set(
        'FilterCategory',
        options.filter.FilterCategory.category.replace(/[\s_]/g, ''),
      );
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

    return this.http.get<ThreadsResponse>(`${this.THREAD_API}/chunk`, { params }).pipe(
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

  getThread(id: string): Observable<ThreadExtended> {
    return this.http
      .get<{ Thread: ThreadExtended }>(`${this.THREAD_API}/${id}`)
      .pipe(map((res) => res.Thread));
  }

  getThreadByID(id: string): Observable<any> {
    return this.http.get(`${this.THREAD_API}/${id}`).pipe(
      map((response: any) => response.Thread), 
    );
  }

  newThread(thread: Thread): Observable<any> {
    return this.http.post(`${this.THREAD_API}`, thread);
  }
}
