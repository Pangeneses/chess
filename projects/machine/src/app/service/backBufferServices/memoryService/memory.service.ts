import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Memory, MemoryExtended } from '../../../types/backBufferTypes/memoryType/memory.type';

@Injectable({ providedIn: 'root' })
export class MemoryService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer/memory';

  private subject = new BehaviorSubject<MemoryExtended[]>([]);
  readonly memories$ = this.subject.asObservable();

  schemaID = '059247EFA5A5DE4A312EA70BB831FA7B';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Memory = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(memory?: MemoryExtended): FormGroup {
    return this.fb.group({
      SchemaID: [this.schemaID],
      MemoryID: [memory?.MemoryID ?? ''],
      MemoryTypeCount: [memory?.MemoryTypeCount ?? 0],
      MemoryHeapCount: [memory?.MemoryHeapCount ?? 0],
      TotalBudget: [memory?.TotalBudget ?? 0],
      AllocationCount: [memory?.AllocationCount ?? 0],
      AllocationIDs: [memory?.AllocationIDs ?? []],
      Comments: [memory?.Comments ?? ''],
      CreatedDate: [memory?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): MemoryExtended => ({
    SchemaID: this.schemaID,
    MemoryID: data.MemoryID ?? data._id ?? '',
    MemoryTypeCount: data.MemoryTypeCount ?? 0,
    MemoryTypes: Array.isArray(data.MemoryTypes) ? data.MemoryTypes.map((m: any) => ({ PropertyFlags: m.PropertyFlags ?? 0, HeapIndex: m.HeapIndex ?? 0 })) : [],
    MemoryHeapCount: data.MemoryHeapCount ?? 0,
    MemoryHeaps: Array.isArray(data.MemoryHeaps) ? data.MemoryHeaps.map((h: any) => ({ Size: h.Size ?? 0, Flags: h.Flags ?? 0 })) : [],
    TotalBudget: data.TotalBudget ?? 0,
    AllocationCount: data.AllocationCount ?? 0,
    AllocationIDs: Array.isArray(data.AllocationIDs) ? data.AllocationIDs : [],
    Comments: data.Comments ?? '',
    CreatedDate: data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: MemoryExtended[]): void {
    const map = new Map<string, MemoryExtended>();
    [...this.subject.value, ...incoming].forEach((m) => {
      if (m.MemoryID) map.set(m.MemoryID, m);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<MemoryExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Memories ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch memories error:', err);
        return of([]);
      }),
    );
  }

  create(memory: Memory): Observable<MemoryExtended> {
    return this.http.post<any>(`${this.API}`, memory).pipe(
      map((res) => this.normalize(res.Memory ?? res)),
      tap((m) => {
        this.merge([m]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create memory error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<MemoryExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Memory ?? res)),
      tap((m) => this.merge([m])),
      catchError((err) => {
        console.error('Get memory error:', err);
        throw err;
      }),
    );
  }

  update(id: string, memory: Memory): Observable<MemoryExtended> {
    return this.http.put<any>(`${this.API}/${id}`, memory).pipe(
      map((res) => this.normalize(res.Memory ?? res)),
      tap((m) => this.merge([m])),
      catchError((err) => {
        console.error('Update memory error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<Memory>): Observable<MemoryExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Memory ?? res)),
      tap((m) => this.merge([m])),
      catchError((err) => {
        console.error('Patch memory error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((m) => m.MemoryID !== id));
      }),
      catchError((err) => {
        console.error('Delete memory error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(memory: MemoryExtended): void {
    this.merge([memory]);
  }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((m) => m.MemoryID !== id));
  }

  updateInState(id: string, updates: Partial<MemoryExtended>): void {
    this.subject.next(this.subject.value.map((m) => (m.MemoryID === id ? { ...m, ...updates } : m)));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): MemoryExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): MemoryExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): MemoryExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): MemoryExtended | undefined {
    const index = this.subject.value.findIndex((m) => m.MemoryID === id);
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
