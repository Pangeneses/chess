import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { ListedUser } from '../../types/userTypes/user.types';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UsersService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'currentUsers';

  private usersSubject = new BehaviorSubject<ListedUser[]>([]);
  public readonly currentListedUsers$ = this.usersSubject.asObservable();

  private activeContextKey = '';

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
        this.usersSubject.next(parsed);
      }
    } catch (e) {
      console.error('Failed to parse stored users:', e);
    }
  }

  private persist(list: ListedUser[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  /* ---------- state ---------- */

  getCurrentUsers(): ListedUser[] {
    return this.usersSubject.value;
  }

  clearCurrentUsers(): void {
    this.activeContextKey = '';
    localStorage.removeItem(this.STORAGE_KEY);
    this.usersSubject.next([]);
  }

  resetForContext(key: string): void {
    if (key !== this.activeContextKey) {
      this.activeContextKey = key;
      this.usersSubject.next([]);
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  /* ---------- dedupe merge ---------- */

  private mergeListedUsers(incoming: ListedUser[]): void {
    const map = new Map<string, ListedUser>();

    this.usersSubject.value.forEach(u =>
      map.set(u.ListedUserID, u)
    );

    incoming.forEach(u =>
      map.set(u.ListedUserID, u)
    );

    const merged = Array.from(map.values());
    this.persist(merged);
    this.usersSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  getUsersChunk(
    regex: string,
    cursor: string | null,
    direction: 'up' | 'down'
  ): Observable<ListedUser[]> {

    const params = new HttpParams()
      .set('regex', regex)
      .set('cursor', cursor || '')
      .set('dir', direction);

    return this.http
      .get<ListedUser[]>(`${this.endpoints.auth.baseV1}/users/search`, { params })
      .pipe(
        tap(users => this.mergeListedUsers(users))
      );
  }
}
