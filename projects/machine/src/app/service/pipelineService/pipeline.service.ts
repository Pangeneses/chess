import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';
import { Pipeline, PipelineExtended } from '../../types/pipelineType/pipeline.type';

@Injectable({ providedIn: 'root' })
export class PipelineService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline';

  private subject = new BehaviorSubject<PipelineExtended[]>([]);
  readonly pipelines$ = this.subject.asObservable();

  schemaID = 'B898A0C6F5974FD29B894B52905BDDDC';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Pipeline = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(pipeline?: PipelineExtended): FormGroup {
    return this.fb.group({
      SchemaID:          [this.schemaID],
      PipelineID:        [pipeline?.PipelineID        ?? ''],
      MMM:               [pipeline?.MMM               ?? ''],
      AccessLevel:       [pipeline?.AccessLevel       ??  0],
      Installed:         [pipeline?.Installed         ?? ''],
      Updated:           [pipeline?.Updated           ?? ''],
      Module:            [pipeline?.Module            ?? ''],
      Server:            [pipeline?.Server            ?? ''],
      Namespace:         [pipeline?.Namespace         ?? ''],
      Enlisted:          [pipeline?.Enlisted          ?? ''],
      ContactID:         [pipeline?.ContactID         ?? ''],
      FirstName:         [pipeline?.FirstName         ?? ''],
      LastName:          [pipeline?.LastName          ?? ''],
      BackbufferRefID:   [pipeline?.BackbufferRefID   ??  []],
      StageRefID:        [pipeline?.StageRefID        ??  []],
      ShaderRefID:       [pipeline?.ShaderRefID       ??  []],
      InputRefID:        [pipeline?.InputRefID        ??  []],
      OutputRefID:       [pipeline?.OutputRefID       ??  []],
      DescriptorRefID:   [pipeline?.DescriptorRefID   ??  []],
      RenderTargetRefID: [pipeline?.RenderTargetRefID ??  []],
      ManPages:          [pipeline?.ManPages          ?? ''],
      Comments:          [pipeline?.Comments          ?? ''],
      CreatedDate:       [pipeline?.CreatedDate       ?? ''],
    });
  }

  private normalize = (data: any): PipelineExtended => ({
    SchemaID:        this.schemaID,
    PipelineID:      data.PipelineID      ?? data._id ?? '',
    MMM:             data.MMM             ?? '',
    AccessLevel:     data.AccessLevel     ?? 0,
    Installed:       data.Installed       ?? '',
    Updated:         data.Updated         ?? '',
    Module:          data.Module          ?? '',
    Server:          data.Server          ?? '',
    Namespace:       data.Namespace       ?? '',
    Enlisted:        data.Enlisted        ?? '',
    ContactID:       data.ContactID       ?? '',
    FirstName:       data.FirstName       ?? '',
    LastName:        data.LastName        ?? '',
    BackbufferRefID:   Array.isArray(data.BackbufferRefID)   ? data.BackbufferRefID   : [],
    StageRefID:        Array.isArray(data.StageRefID)        ? data.StageRefID        : [],
    ShaderRefID:       Array.isArray(data.ShaderRefID)       ? data.ShaderRefID       : [],
    InputRefID:        Array.isArray(data.InputRefID)        ? data.InputRefID        : [],
    OutputRefID:       Array.isArray(data.OutputRefID)       ? data.OutputRefID       : [],
    DescriptorRefID:   Array.isArray(data.DescriptorRefID)   ? data.DescriptorRefID   : [],
    RenderTargetRefID: Array.isArray(data.RenderTargetRefID) ? data.RenderTargetRefID : [],
    ManPages:        data.ManPages  ?? '',
    Comments:        data.Comments  ?? '',
    CreatedDate:     data.CreatedDate ?? new Date().toISOString(),
  });

  private merge(incoming: PipelineExtended[]): void {
    const map = new Map<string, PipelineExtended>();
    [...this.subject.value, ...incoming].forEach((p) => {
      if (p.PipelineID) map.set(p.PipelineID, p);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  fetch(): Observable<PipelineExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Pipelines ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch pipelines error:', err);
        return of([]);
      }),
    );
  }

  create(pipeline: Pipeline): Observable<PipelineExtended> {
    return this.http.post<any>(`${this.API}`, pipeline).pipe(
      map((res) => this.normalize(res.Pipeline ?? res)),
      tap((p) => {
        this.merge([p]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create pipeline error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<PipelineExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Pipeline ?? res)),
      tap((p) => this.merge([p])),
      catchError((err) => {
        console.error('Get pipeline error:', err);
        throw err;
      }),
    );
  }

  update(id: string, pipeline: Pipeline): Observable<PipelineExtended> {
    return this.http.put<any>(`${this.API}/${id}`, pipeline).pipe(
      map((res) => this.normalize(res.Pipeline ?? res)),
      tap((p) => this.merge([p])),
      catchError((err) => {
        console.error('Update pipeline error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<Pipeline>): Observable<PipelineExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Pipeline ?? res)),
      tap((p) => this.merge([p])),
      catchError((err) => {
        console.error('Patch pipeline error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        const filtered = this.subject.value.filter((p) => p.PipelineID !== id);
        this.subject.next(filtered);
      }),
      catchError((err) => {
        console.error('Delete pipeline error:', err);
        throw err;
      }),
    );
  }

  private currentIndex = 0;

  current(): PipelineExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): PipelineExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): PipelineExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): PipelineExtended | undefined {
    const index = this.subject.value.findIndex((p) => p.PipelineID === id);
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