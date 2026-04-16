import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Allocation, AllocationExtended } from '../../../types/backBufferTypes/allocationType/allocation.type';

@Injectable({ providedIn: 'root' })
export class AllocationService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer/allocation';

  private subject = new BehaviorSubject<AllocationExtended[]>([]);
  readonly allocations$ = this.subject.asObservable();

  schemaID = 'F129DC7C5BC208F1C1CA31CEAA0D26C7';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Allocation = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(allocation?: AllocationExtended): FormGroup {
    return this.fb.group({
      SchemaID: [this.schemaID],
      AllocationID: [allocation?.AllocationID ?? ''],
      AllocationSize: [allocation?.AllocationSize ?? 0],
      MemoryTypeIndex: [allocation?.MemoryTypeIndex ?? 0],
      Size: [allocation?.Size ?? 0],
      Alignment: [allocation?.Alignment ?? 0],
      MemoryTypeBits: [allocation?.MemoryTypeBits ?? 0],
      DeviceMemoryID: [allocation?.DeviceMemoryID ?? ''],
      MappedOffset: [allocation?.MappedOffset ?? 0],
      MappedSize: [allocation?.MappedSize ?? 0],
      IsMapped: [allocation?.IsMapped ?? false],
      Comments: [allocation?.Comments ?? ''],
      CreatedDate: [allocation?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): AllocationExtended => ({
    SchemaID: this.schemaID,
    AllocationID: data.AllocationID ?? data._id ?? '',
    AllocationSize: data.AllocationSize ?? 0,
    MemoryTypeIndex: data.MemoryTypeIndex ?? 0,
    Size: data.Size ?? 0,
    Alignment: data.Alignment ?? 0,
    MemoryTypeBits: data.MemoryTypeBits ?? 0,
    DeviceMemoryID: data.DeviceMemoryID ?? '',
    MappedOffset: data.MappedOffset ?? 0,
    MappedSize: data.MappedSize ?? 0,
    IsMapped: data.IsMapped ?? false,
    Comments: data.Comments ?? '',
    CreatedDate: data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: AllocationExtended[]): void {
    const map = new Map<string, AllocationExtended>();
    [...this.subject.value, ...incoming].forEach((a) => {
      if (a.AllocationID) map.set(a.AllocationID, a);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<AllocationExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Allocations ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch allocations error:', err);
        return of([]);
      }),
    );
  }

  create(allocation: Allocation): Observable<AllocationExtended> {
    return this.http.post<any>(`${this.API}`, allocation).pipe(
      map((res) => this.normalize(res.Allocation ?? res)),
      tap((a) => {
        this.merge([a]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create allocation error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<AllocationExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Allocation ?? res)),
      tap((a) => this.merge([a])),
      catchError((err) => {
        console.error('Get allocation error:', err);
        throw err;
      }),
    );
  }

  update(id: string, allocation: Allocation): Observable<AllocationExtended> {
    return this.http.put<any>(`${this.API}/${id}`, allocation).pipe(
      map((res) => this.normalize(res.Allocation ?? res)),
      tap((a) => this.merge([a])),
      catchError((err) => {
        console.error('Update allocation error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<Allocation>): Observable<AllocationExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Allocation ?? res)),
      tap((a) => this.merge([a])),
      catchError((err) => {
        console.error('Patch allocation error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((a) => a.AllocationID !== id));
      }),
      catchError((err) => {
        console.error('Delete allocation error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(allocation: AllocationExtended): void {
    this.merge([allocation]);
  }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((a) => a.AllocationID !== id));
  }

  updateInState(id: string, updates: Partial<AllocationExtended>): void {
    this.subject.next(this.subject.value.map((a) => (a.AllocationID === id ? { ...a, ...updates } : a)));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): AllocationExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): AllocationExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): AllocationExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): AllocationExtended | undefined {
    const index = this.subject.value.findIndex((a) => a.AllocationID === id);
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
