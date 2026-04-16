import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { CMDBuffer, CMDBufferExtended } from '../../../types/backBufferTypes/cmdBufferType/cmd.buffer.type';

@Injectable({ providedIn: 'root' })
export class CMDBufferService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer/cmdbuffer';

  private subject = new BehaviorSubject<CMDBufferExtended[]>([]);
  readonly cmdBuffers$ = this.subject.asObservable();

  schemaID = '317FA18B724EE8DC3BCF5D7793ED038E';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: CMDBuffer = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(cmdBuffer?: CMDBufferExtended): FormGroup {
    return this.fb.group({
      SchemaID: [this.schemaID],
      CMDBufferID: [cmdBuffer?.CMDBufferID ?? ''],
      CommandQueueFamilyIndex: [cmdBuffer?.CommandQueueFamilyIndex ?? 0],
      CommandQueueFlags: [cmdBuffer?.CommandQueueFlags ?? 0],
      CommandBufferLevel: [cmdBuffer?.CommandBufferLevel ?? 0],
      CommandBufferCount: [cmdBuffer?.CommandBufferCount ?? 0],
      Comments: [cmdBuffer?.Comments ?? ''],
      CreatedDate: [cmdBuffer?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): CMDBufferExtended => ({
    SchemaID: this.schemaID,
    CMDBufferID: data.CMDBufferID ?? data._id ?? '',
    CommandQueueFamilyIndex: data.CommandQueueFamilyIndex ?? 0,
    CommandQueueFlags: data.CommandQueueFlags ?? 0,
    CommandBufferLevel: data.CommandBufferLevel ?? 0,
    CommandBufferCount: data.CommandBufferCount ?? 0,
    Comments: data.Comments ?? '',
    CreatedDate: data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: CMDBufferExtended[]): void {
    const map = new Map<string, CMDBufferExtended>();
    [...this.subject.value, ...incoming].forEach((c) => {
      if (c.CMDBufferID) map.set(c.CMDBufferID, c);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<CMDBufferExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.CMDBuffers ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch cmd buffers error:', err);
        return of([]);
      }),
    );
  }

  create(cmdBuffer: CMDBuffer): Observable<CMDBufferExtended> {
    return this.http.post<any>(`${this.API}`, cmdBuffer).pipe(
      map((res) => this.normalize(res.CMDBuffer ?? res)),
      tap((c) => {
        this.merge([c]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create cmd buffer error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<CMDBufferExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.CMDBuffer ?? res)),
      tap((c) => this.merge([c])),
      catchError((err) => {
        console.error('Get cmd buffer error:', err);
        throw err;
      }),
    );
  }

  update(id: string, cmdBuffer: CMDBuffer): Observable<CMDBufferExtended> {
    return this.http.put<any>(`${this.API}/${id}`, cmdBuffer).pipe(
      map((res) => this.normalize(res.CMDBuffer ?? res)),
      tap((c) => this.merge([c])),
      catchError((err) => {
        console.error('Update cmd buffer error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<CMDBuffer>): Observable<CMDBufferExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.CMDBuffer ?? res)),
      tap((c) => this.merge([c])),
      catchError((err) => {
        console.error('Patch cmd buffer error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((c) => c.CMDBufferID !== id));
      }),
      catchError((err) => {
        console.error('Delete cmd buffer error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(cmdBuffer: CMDBufferExtended): void {
    this.merge([cmdBuffer]);
  }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((c) => c.CMDBufferID !== id));
  }

  updateInState(id: string, updates: Partial<CMDBufferExtended>): void {
    this.subject.next(this.subject.value.map((c) => (c.CMDBufferID === id ? { ...c, ...updates } : c)));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): CMDBufferExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): CMDBufferExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): CMDBufferExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): CMDBufferExtended | undefined {
    const index = this.subject.value.findIndex((c) => c.CMDBufferID === id);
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
