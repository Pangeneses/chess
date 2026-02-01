import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { Login } from '../../types/loginTypes/login.types'

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoginsService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'currentLogins';

  private usersSubject = new BehaviorSubject<Login[]>([]);
  public readonly currentLogins$ = this.usersSubject.asObservable();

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
      console.error('Failed to parse savedLogins:', e);
    }
  }

  private persist(list: Login[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  /* ---------- state ---------- */

  getCurrentLogins(): Login[] {
    return this.usersSubject.value;
  }

  clearCurrentLogins(): void {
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

  private mergeLogins(incoming: Login[]): void {
    const map = new Map<string, Login>();

    this.usersSubject.value.forEach(u =>
      map.set(u.LoginUserID, u)
    );

    incoming.forEach(u =>
      map.set(u.LoginUserID, u)
    );

    const merged = Array.from(map.values());
    this.persist(merged);
    this.usersSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  getLoginsChunk(
    regex: string,
    cursor: string | null,
    direction: 'up' | 'down'
  ): Observable<Login[]> {

    const params = new HttpParams()
      .set('regex', regex)
      .set('cursor', cursor || '')
      .set('dir', direction);

    return this.http
      .get<Login[]>(`${this.endpoints.auth.baseV1}/users/search`, { params })
      .pipe(
        tap(users => this.mergeLogins(users))
      );
  }
}
