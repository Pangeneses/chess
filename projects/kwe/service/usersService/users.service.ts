import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { User } from '../userService/user.service';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UsersService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'currentUsers';

  private usersSubject = new BehaviorSubject<User[]>([]);
  public readonly currentUsers$ = this.usersSubject.asObservable();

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
      console.error('Failed to parse savedUsers:', e);
    }
  }

  private persist(list: User[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  /* ---------- state ---------- */

  getCurrentUsers(): User[] {
    return this.usersSubject.value;
  }

  clearCurrentUsers(): void {
    this.activeContextKey = '';
    localStorage.removeItem(this.STORAGE_KEY);
    this.usersSubject.next([]);
  }

  /**
   * Call this ONLY when the semantic query changes
   * (e.g. new regex, new search mode)
   */
  resetForContext(key: string): void {
    if (key !== this.activeContextKey) {
      this.activeContextKey = key;
      this.usersSubject.next([]);
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  /* ---------- dedupe merge ---------- */

  private mergeUsers(incoming: User[]): void {
    const map = new Map<string, User>();

    // existing first so incoming overwrites
    this.usersSubject.value.forEach(u =>
      map.set(u.UserID, u)
    );

    incoming.forEach(u =>
      map.set(u.UserID, u)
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
  ): Observable<User[]> {

    const params = new HttpParams()
      .set('regex', regex)
      .set('cursor', cursor || '')
      .set('dir', direction);

    return this.http
      .get<User[]>(`${this.endpoints.auth.baseV1}/users/search`, { params })
      .pipe(
        tap(users => this.mergeUsers(users))
      );
  }
}
