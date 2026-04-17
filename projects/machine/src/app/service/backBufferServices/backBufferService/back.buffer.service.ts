import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';
import { BackBuffer, BackBufferExtended } from '../../../types/backBufferTypes/backBufferType/back.buffer.type';

@Injectable({ providedIn: 'root' })
export class BackBufferService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer';

  private subject = new BehaviorSubject<BackBufferExtended[]>([]);
  readonly pipelines$ = this.subject.asObservable();

  schemaID = 'FD2C6EC363E1407297618595122576B9';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: BackBuffer = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(backBuffer?: BackBufferExtended): FormGroup {
    return this.fb.group({
      SchemaID:        [this.schemaID],
      BackbufferID:    [backBuffer?.BackbufferID    ?? ''],
      InstanceRefID:   [backBuffer?.InstanceRefID   ?? ''],
      SurfaceRefID:    [backBuffer?.SurfaceRefID    ?? []],
      DeviceRefID:     [backBuffer?.DeviceRefID     ?? []],
      QueueRefID:      [backBuffer?.QueueRefID      ?? []],
      CMDBufferRefID:  [backBuffer?.CMDBufferRefID  ?? []],
      SemaphoreRefID:  [backBuffer?.SemaphoreRefID  ?? []],
      BufferRefID:     [backBuffer?.BufferRefID     ?? []],
      BarrierRefID:    [backBuffer?.BarrierRefID    ?? []],
      MemoryRefID:     [backBuffer?.MemoryRefID     ?? []],
      AllocationRefID: [backBuffer?.AllocationRefID ?? []],
      ManPages:        [backBuffer?.ManPages        ?? ''],
      Comments:        [backBuffer?.Comments        ?? ''],
      CreatedDate:     [backBuffer?.CreatedDate     ?? ''],
    });
  }

  private normalize = (data: any): BackBufferExtended => ({
    SchemaID:        this.schemaID,
    BackbufferID:    data.BackbufferID                  ?? data._id ?? '',
    MMM:             data.MMM                           ?? '',
    InstanceRefID:   data.InstanceRefID                 ?? '',
    SurfaceRefID:    Array.isArray(data.SurfaceRefID)    ? data.SurfaceRefID    : [],
    DeviceRefID:     Array.isArray(data.DeviceRefID)     ? data.DeviceRefID     : [],
    QueueRefID:      Array.isArray(data.QueueRefID)      ? data.QueueRefID      : [],
    CMDBufferRefID:  Array.isArray(data.CMDBufferRefID)  ? data.CMDBufferRefID  : [],
    SemaphoreRefID:  Array.isArray(data.SemaphoreRefID)  ? data.SemaphoreRefID  : [],
    BufferRefID:     Array.isArray(data.BufferRefID)     ? data.BufferRefID     : [],
    BarrierRefID:    Array.isArray(data.BarrierRefID)    ? data.BarrierRefID    : [],
    MemoryRefID:     Array.isArray(data.MemoryRefID)     ? data.MemoryRefID     : [],
    AllocationRefID: Array.isArray(data.AllocationRefID) ? data.AllocationRefID : [],
    ManPages:        data.ManPages                      ?? '',
    Comments:        data.Comments                      ?? '',
    CreatedDate:     data.CreatedDate                   ?? new Date().toISOString(),
  });

  private merge(incoming: BackBufferExtended[]): void {
    const map = new Map<string, BackBufferExtended>();
    [...this.subject.value, ...incoming].forEach((p) => {
      if (p.BackbufferID) map.set(p.BackbufferID, p);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  fetch(): Observable<BackBufferExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.BackBuffers ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch backbuffer error:', err);
        return of([]);
      }),
    );
  }

  create(pipeline: BackBuffer): Observable<BackBufferExtended> {
    return this.http.post<any>(`${this.API}`, pipeline).pipe(
      map((res) => this.normalize(res.Application ?? res)),
      tap((p) => {
        this.merge([p]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create backbuffer error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<BackBufferExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Application ?? res)),
      tap((p) => this.merge([p])),
      catchError((err) => {
        console.error('Get backbuffer error:', err);
        throw err;
      }),
    );
  }

  update(id: string, pipeline: BackBuffer): Observable<BackBufferExtended> {
    return this.http.put<any>(`${this.API}/${id}`, pipeline).pipe(
      map((res) => this.normalize(res.Application ?? res)),
      tap((p) => this.merge([p])),
      catchError((err) => {
        console.error('Update backbuffer error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<BackBuffer>): Observable<BackBufferExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Application ?? res)),
      tap((p) => this.merge([p])),
      catchError((err) => {
        console.error('Patch backbuffer error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        const filtered = this.subject.value.filter((p) => p.BackbufferID !== id);
        this.subject.next(filtered);
      }),
      catchError((err) => {
        console.error('Delete backbuffer error:', err);
        throw err;
      }),
    );
  }

  private currentIndex = 0;

  current(): BackBufferExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): BackBufferExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): BackBufferExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): BackBufferExtended | undefined {
    const index = this.subject.value.findIndex((p) => p.BackbufferID === id);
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