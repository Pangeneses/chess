import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Queue, QueueExtended } from '../../../types/backBufferTypes/queueType/queue.type';

@Injectable({ providedIn: 'root' })
export class QueueService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer/queue';

  private subject = new BehaviorSubject<QueueExtended[]>([]);
  readonly queues$ = this.subject.asObservable();

  schemaID = 'CEAC210EF45F414E94854FB17E42F95F';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Queue = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(queue?: QueueExtended): FormGroup {
    return this.fb.group({
      SchemaID: [this.schemaID],
      QueueID: [queue?.QueueID ?? ''],
      GraphicsFamily: [queue?.GraphicsFamily ?? 0],
      ComputeFamily: [queue?.ComputeFamily ?? 0],
      TransferFamily: [queue?.TransferFamily ?? 0],
      PresentFamily: [queue?.PresentFamily ?? 0],
      FamilyCount: [queue?.FamilyCount ?? 0],
      QueueFamilyProperties: [queue?.QueueFamilyProperties ?? []],
      CreateInfoCount: [queue?.CreateInfoCount ?? 0],
      QueueCreateInfo: [queue?.QueueCreateInfo ?? []],
      Comments: [queue?.Comments ?? ''],
      CreatedDate: [queue?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): QueueExtended => ({
    SchemaID: this.schemaID,
    QueueID: data.QueueID ?? data._id ?? '',
    GraphicsFamily: data.GraphicsFamily ?? 0,
    ComputeFamily: data.ComputeFamily ?? 0,
    TransferFamily: data.TransferFamily ?? 0,
    PresentFamily: data.PresentFamily ?? 0,
    FamilyCount: data.FamilyCount ?? 0,
    QueueFamilyProperties: Array.isArray(data.QueueFamilyProperties)
      ? data.QueueFamilyProperties.map((p: any) => ({
          QueueFlags: p.QueueFlags ?? 0,
          QueueCount: p.QueueCount ?? 0,
          TimestampValidBits: p.TimestampValidBits ?? 0,
          MinImageTransferGranularityWidth: p.MinImageTransferGranularityWidth ?? 0,
          MinImageTransferGranularityHeight: p.MinImageTransferGranularityHeight ?? 0,
          MinImageTransferGranularityDepth: p.MinImageTransferGranularityDepth ?? 0,
        }))
      : [],
    CreateInfoCount: data.CreateInfoCount ?? 0,
    QueueCreateInfo: Array.isArray(data.QueueCreateInfo)
      ? data.QueueCreateInfo.map((q: any) => ({
          QueueFamilyIndex: q.QueueFamilyIndex ?? 0,
          QueueCount: q.QueueCount ?? 0,
          PriorityCount: q.PriorityCount ?? 0,
          Priority: Array.isArray(q.Priority) ? q.Priority : [],
        }))
      : [],
    Comments: data.Comments ?? '',
    CreatedDate: data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: QueueExtended[]): void {
    const map = new Map<string, QueueExtended>();
    [...this.subject.value, ...incoming].forEach((q) => {
      if (q.QueueID) map.set(q.QueueID, q);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<QueueExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Queues ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch queues error:', err);
        return of([]);
      }),
    );
  }

  create(queue: Queue): Observable<QueueExtended> {
    return this.http.post<any>(`${this.API}`, queue).pipe(
      map((res) => this.normalize(res.Queue ?? res)),
      tap((q) => {
        this.merge([q]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create queue error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<QueueExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Queue ?? res)),
      tap((q) => this.merge([q])),
      catchError((err) => {
        console.error('Get queue error:', err);
        throw err;
      }),
    );
  }

  update(id: string, queue: Queue): Observable<QueueExtended> {
    return this.http.put<any>(`${this.API}/${id}`, queue).pipe(
      map((res) => this.normalize(res.Queue ?? res)),
      tap((q) => this.merge([q])),
      catchError((err) => {
        console.error('Update queue error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<Queue>): Observable<QueueExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Queue ?? res)),
      tap((q) => this.merge([q])),
      catchError((err) => {
        console.error('Patch queue error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((q) => q.QueueID !== id));
      }),
      catchError((err) => {
        console.error('Delete queue error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(queue: QueueExtended): void {
    this.merge([queue]);
  }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((q) => q.QueueID !== id));
  }

  updateInState(id: string, updates: Partial<QueueExtended>): void {
    this.subject.next(this.subject.value.map((q) => (q.QueueID === id ? { ...q, ...updates } : q)));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): QueueExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): QueueExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): QueueExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): QueueExtended | undefined {
    const index = this.subject.value.findIndex((q) => q.QueueID === id);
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
