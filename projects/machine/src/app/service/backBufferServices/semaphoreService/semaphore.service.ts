import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Semaphore, SemaphoreExtended } from '../../../types/backBufferTypes/semaphoreType/semaphore.type';

@Injectable({ providedIn: 'root' })
export class SemaphoreService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer/semaphore';

  private subject = new BehaviorSubject<SemaphoreExtended[]>([]);
  readonly semaphores$ = this.subject.asObservable();

  schemaID = '745B8066481424E1E735E8FCDC818BDF';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Semaphore = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(semaphore?: SemaphoreExtended): FormGroup {
    return this.fb.group({
      SchemaID: [this.schemaID],
      SemaphoreID: [semaphore?.SemaphoreID ?? ''],
      SemaphoreCreateInfoFlags: [semaphore?.SemaphoreCreateInfoFlags ?? 0],
      FenceCreateInfoFlags: [semaphore?.FenceCreateInfoFlags ?? 0],
      Comments: [semaphore?.Comments ?? ''],
      CreatedDate: [semaphore?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): SemaphoreExtended => ({
    SchemaID: this.schemaID,
    SemaphoreID: data.SemaphoreID ?? data._id ?? '',
    SemaphoreCreateInfoFlags: data.SemaphoreCreateInfoFlags ?? 0,
    FenceCreateInfoFlags: data.FenceCreateInfoFlags ?? 0,
    Comments: data.Comments ?? '',
    CreatedDate: data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: SemaphoreExtended[]): void {
    const map = new Map<string, SemaphoreExtended>();
    [...this.subject.value, ...incoming].forEach((s) => {
      if (s.SemaphoreID) map.set(s.SemaphoreID, s);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<SemaphoreExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Semaphores ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch semaphores error:', err);
        return of([]);
      }),
    );
  }

  create(semaphore: Semaphore): Observable<SemaphoreExtended> {
    return this.http.post<any>(`${this.API}`, semaphore).pipe(
      map((res) => this.normalize(res.Semaphore ?? res)),
      tap((s) => {
        this.merge([s]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create semaphore error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<SemaphoreExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Semaphore ?? res)),
      tap((s) => this.merge([s])),
      catchError((err) => {
        console.error('Get semaphore error:', err);
        throw err;
      }),
    );
  }

  update(id: string, semaphore: Semaphore): Observable<SemaphoreExtended> {
    return this.http.put<any>(`${this.API}/${id}`, semaphore).pipe(
      map((res) => this.normalize(res.Semaphore ?? res)),
      tap((s) => this.merge([s])),
      catchError((err) => {
        console.error('Update semaphore error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<Semaphore>): Observable<SemaphoreExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Semaphore ?? res)),
      tap((s) => this.merge([s])),
      catchError((err) => {
        console.error('Patch semaphore error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((s) => s.SemaphoreID !== id));
      }),
      catchError((err) => {
        console.error('Delete semaphore error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(semaphore: SemaphoreExtended): void {
    this.merge([semaphore]);
  }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((s) => s.SemaphoreID !== id));
  }

  updateInState(id: string, updates: Partial<SemaphoreExtended>): void {
    this.subject.next(this.subject.value.map((s) => (s.SemaphoreID === id ? { ...s, ...updates } : s)));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): SemaphoreExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): SemaphoreExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): SemaphoreExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): SemaphoreExtended | undefined {
    const index = this.subject.value.findIndex((s) => s.SemaphoreID === id);
    if (index !== -1) this.currentIndex = index;
    return this.current();
  }

  get count(): number {
    return this.subject.value.length;
  }
  get index(): number {
    return this.currentIndex;
  }
}
