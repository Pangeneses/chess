import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';
import { environment } from '@kwe/environments/environment';

export interface Thread {
  ThreadID: string;
  ThreadUserID: string;
  ThreadUserName: string;
  ThreadUserAvatar: string;
  ThreadTitle: string;
  ThreadBody: string;
  ThreadPosts: string[];
  ThreadDate: string;
  ThreadAccess: number;
  ThreadCategory: EnumForumCategory;
  ThreadHashtags: string[];
}

export interface ThreadsResponse {
  Threads: Thread[];
}

@Injectable({ providedIn: 'root' })
export class ThreadService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'threads_v1';

  private threadsSubject = new BehaviorSubject<Thread[]>([]);
  readonly stream$ = this.threadsSubject.asObservable();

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
        this.threadsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.threadsSubject.next([]);
    }
  }

  private persist(list: Thread[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearThreads(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.threadsSubject.next([]);
  }

  getSnapshot(): Thread[] {
    return this.threadsSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (d: any): Thread => ({
    ThreadID: d.ThreadID ?? '',
    ThreadUserID: d.ThreadUserID ?? '',
    ThreadUserName: d.ThreadUserName ?? '',
    ThreadUserAvatar: d.ThreadUserAvatar ?? '',
    ThreadTitle: d.ThreadTitle ?? '',
    ThreadBody: d.ThreadBody ?? '',
    ThreadPosts: Array.isArray(d.ThreadPosts) ? d.ThreadPosts : [],
    ThreadDate: d.ThreadDate ?? new Date().toISOString(),
    ThreadAccess: d.ThreadAccess ?? 0,
    ThreadCategory: d.ThreadCategory ?? EnumForumCategory.Unspecified,
    ThreadHashtags: Array.isArray(d.ThreadHashtags) ? d.ThreadHashtags : [],
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearThreads();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: Thread[]): void {
    const map = new Map<string, Thread>();

    [...this.threadsSubject.value, ...incoming].forEach(t =>
      map.set(t.ThreadID, t)
    );

    const merged = [...map.values()].sort(
      (a, b) =>
        new Date(b.ThreadDate).getTime() -
        new Date(a.ThreadDate).getTime()
    );

    this.persist(merged);
    this.threadsSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchChunk(opts: {
    limit: number;
    cursor?: string;
    direction?: 'up' | 'down';
    filters?: {
      ThreadUserID?: string;
      ThreadCategory?: EnumForumCategory;
      ThreadHashtags?: string[];
      ThreadFrom?: string;
      ThreadTo?: string;
    };
  }): Observable<boolean> {

    let params = new HttpParams().set('limit', opts.limit.toString());

    if (opts.cursor) params = params.set('lastID', opts.cursor);
    if (opts.direction) params = params.set('direction', opts.direction);

    const f = opts.filters ?? {};

    if (f.ThreadUserID)
      params = params.set('ThreadUserID', f.ThreadUserID);

    if (f.ThreadCategory && f.ThreadCategory !== EnumForumCategory.Unspecified) {
      params = params.set(
        'ThreadCategory',
        f.ThreadCategory.replace(/[\s_]/g, '')
      );
    }

    f.ThreadHashtags?.forEach(tag =>
      tag.trim() && (params = params.append('ThreadHashtags', tag.trim()))
    );

    if (f.ThreadFrom)
      params = params.set('ThreadFrom', new Date(f.ThreadFrom).toISOString());

    if (f.ThreadTo)
      params = params.set('ThreadTo', new Date(f.ThreadTo).toISOString());

    return this.http
      .get<ThreadsResponse | Thread[]>(
        `${this.endpoints.cerberus.baseV1}/threads/chunk`,
        { params }
      )
      .pipe(
        map(res => Array.isArray(res) ? res : res.Threads),
        map(arr => arr.map(this.normalize)),
        tap(list => {
          if (list.length) this.merge(list);
        }),
        map(list => list.length > 0),
        catchError(() => of(false))
      );
  }

  /* ---------- single ---------- */

  getThreadByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.cerberus.baseV1}/threads/${id}`);
  }

  newThread(thread: Thread): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/threads`, thread);
  }
}

export enum EnumForumCategory {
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
