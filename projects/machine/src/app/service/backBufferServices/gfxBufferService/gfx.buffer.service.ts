import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { GfxBuffer, GfxBufferExtended } from '../../../types/backBufferTypes/gfxBufferType/gfx.buffer.type';

@Injectable({ providedIn: 'root' })
export class GfxBufferService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/gfxbuffer';

  private subject = new BehaviorSubject<GfxBufferExtended[]>([]);
  readonly gfxBuffers$ = this.subject.asObservable();

  schemaID = '';

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: GfxBuffer = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(gfxBuffer?: GfxBufferExtended): FormGroup {
    return this.fb.group({
      SchemaID:                  [this.schemaID],
      GfxBufferID:               [gfxBuffer?.GfxBufferID ?? ''],
      Size:                      [gfxBuffer?.Size ?? 0],
      Usage:                     [gfxBuffer?.Usage ?? 0],
      SharingMode:               [gfxBuffer?.SharingMode ?? 0],
      QueueFamilyIndices:        [gfxBuffer?.QueueFamilyIndices ?? 0],
      MemorySize:                [gfxBuffer?.MemorySize ?? 0],
      MemoryAlignment:           [gfxBuffer?.MemoryAlignment ?? 0],
      MemoryTypBits:             [gfxBuffer?.MemoryTypBits ?? 0],
      AllocationSize:            [gfxBuffer?.AllocationSize ?? 0],
      AllocationMemoryTypeIndex: [gfxBuffer?.AllocationMemoryTypeIndex ?? 0],
      PhysDeviceMemoryTypeCount: [gfxBuffer?.PhysDeviceMemoryTypeCount ?? 0],
      PhysDeviceMemoryHeapCount: [gfxBuffer?.PhysDeviceMemoryHeapCount ?? 0],
      DeviceSize:                [gfxBuffer?.DeviceSize ?? 0],
      Comments:                  [gfxBuffer?.Comments ?? ''],
      CreatedDate:               [gfxBuffer?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): GfxBufferExtended => ({
    SchemaID:                  this.schemaID,
    GfxBufferID:               data.GfxBufferID ?? data._id ?? '',
    Size:                      data.Size ?? 0,
    Usage:                     data.Usage ?? 0,
    SharingMode:               data.SharingMode ?? 0,
    QueueFamilyIndices:        data.QueueFamilyIndices ?? 0,
    MemorySize:                data.MemorySize ?? 0,
    MemoryAlignment:           data.MemoryAlignment ?? 0,
    MemoryTypBits:             data.MemoryTypBits ?? 0,
    AllocationSize:            data.AllocationSize ?? 0,
    AllocationMemoryTypeIndex: data.AllocationMemoryTypeIndex ?? 0,
    PhysDeviceMemoryTypeCount: data.PhysDeviceMemoryTypeCount ?? 0,
    PhysDeviceMemoryType:      Array.isArray(data.PhysDeviceMemoryType)
      ? data.PhysDeviceMemoryType.map((m: any) => ({ PropertyFlags: m.PropertyFlags ?? 0, HeapIndex: m.HeapIndex ?? 0 }))
      : [],
    PhysDeviceMemoryHeapCount: data.PhysDeviceMemoryHeapCount ?? 0,
    PhysDeviceMemoryHeap:      Array.isArray(data.PhysDeviceMemoryHeap)
      ? data.PhysDeviceMemoryHeap.map((h: any) => ({ Size: h.Size ?? 0, Flags: h.Flags ?? 0 }))
      : [],
    DeviceSize:                data.DeviceSize ?? 0,
    Comments:                  data.Comments ?? '',
    CreatedDate:               data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: GfxBufferExtended[]): void {
    const map = new Map<string, GfxBufferExtended>();
    [...this.subject.value, ...incoming].forEach((g) => {
      if (g.GfxBufferID) map.set(g.GfxBufferID, g);
    });
    const merged = [...map.values()].sort(
      (a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime()
    );
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<GfxBufferExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.GfxBuffers ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => { console.error('Fetch gfx buffers error:', err); return of([]); })
    );
  }

  create(gfxBuffer: GfxBuffer): Observable<GfxBufferExtended> {
    return this.http.post<any>(`${this.API}`, gfxBuffer).pipe(
      map((res) => this.normalize(res.GfxBuffer ?? res)),
      tap((g) => {
        this.merge([g]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => { console.error('Create gfx buffer error:', err); throw err; })
    );
  }

  getByID(id: string): Observable<GfxBufferExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.GfxBuffer ?? res)),
      tap((g) => this.merge([g])),
      catchError((err) => { console.error('Get gfx buffer error:', err); throw err; })
    );
  }

  update(id: string, gfxBuffer: GfxBuffer): Observable<GfxBufferExtended> {
    return this.http.put<any>(`${this.API}/${id}`, gfxBuffer).pipe(
      map((res) => this.normalize(res.GfxBuffer ?? res)),
      tap((g) => this.merge([g])),
      catchError((err) => { console.error('Update gfx buffer error:', err); throw err; })
    );
  }

  patch(id: string, updates: Partial<GfxBuffer>): Observable<GfxBufferExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.GfxBuffer ?? res)),
      tap((g) => this.merge([g])),
      catchError((err) => { console.error('Patch gfx buffer error:', err); throw err; })
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((g) => g.GfxBufferID !== id));
      }),
      catchError((err) => { console.error('Delete gfx buffer error:', err); throw err; })
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(gfxBuffer: GfxBufferExtended): void { this.merge([gfxBuffer]); }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((g) => g.GfxBufferID !== id));
  }

  updateInState(id: string, updates: Partial<GfxBufferExtended>): void {
    this.subject.next(this.subject.value.map((g) => g.GfxBufferID === id ? { ...g, ...updates } : g));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): GfxBufferExtended | undefined { return this.subject.value[this.currentIndex]; }

  next(): GfxBufferExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): GfxBufferExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): GfxBufferExtended | undefined {
    const index = this.subject.value.findIndex((g) => g.GfxBufferID === id);
    if (index !== -1) this.currentIndex = index;
    return this.current();
  }

  get count(): number { return this.subject.value.length; }
  get index(): number { return this.currentIndex; }
}