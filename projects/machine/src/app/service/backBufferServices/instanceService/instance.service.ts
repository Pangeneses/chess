import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Instance, InstanceExtended } from '../../../types/backBufferTypes/instanceType/instance.type';

@Injectable({ providedIn: 'root' })
export class InstanceService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/machine/pipeline/backbuffer/instance';

  private subject = new BehaviorSubject<InstanceExtended[]>([]);
  readonly instances$ = this.subject.asObservable();

  schemaID = 'F6333CF1E0BFCB510D55699C2F7BD0E4';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
  ) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Instance = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(instance?: InstanceExtended): FormGroup {
    return this.fb.group({
      SchemaID: [this.schemaID],
      InstanceID: [instance?.InstanceID ?? ''],
      ApplicationName: [instance?.ApplicationName ?? ''],
      ApplicationVersion: [instance?.ApplicationVersion ?? ''],
      EngineName: [instance?.EngineName ?? ''],
      EngineVersion: [instance?.EngineVersion ?? ''],
      ApiVersion: [instance?.ApiVersion ?? ''],
      EnabledLayerCount: [instance?.EnabledLayerCount ?? 0],
      EnabledLayerNames: [instance?.EnabledLayerNames ?? []],
      EnabledExtensionCount: [instance?.EnabledExtensionCount ?? 0],
      EnabledExtensionNames: [instance?.EnabledExtensionNames ?? []],
      Comments: [instance?.Comments ?? ''],
      CreatedDate: [instance?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): InstanceExtended => ({
    SchemaID: this.schemaID,
    InstanceID: data.InstanceID ?? data._id ?? '',
    ApplicationName: data.ApplicationName ?? '',
    ApplicationVersion: data.ApplicationVersion ?? '',
    EngineName: data.EngineName ?? '',
    EngineVersion: data.EngineVersion ?? '',
    ApiVersion: data.ApiVersion ?? '',
    EnabledLayerCount: data.EnabledLayerCount ?? 0,
    EnabledLayerNames: Array.isArray(data.EnabledLayerNames) ? data.EnabledLayerNames : [],
    EnabledExtensionCount: data.EnabledExtensionCount ?? 0,
    EnabledExtensionNames: Array.isArray(data.EnabledExtensionNames) ? data.EnabledExtensionNames : [],
    Comments: data.Comments ?? '',
    CreatedDate: data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: InstanceExtended[]): void {
    const map = new Map<string, InstanceExtended>();
    [...this.subject.value, ...incoming].forEach((i) => {
      if (i.InstanceID) map.set(i.InstanceID, i);
    });
    const merged = [...map.values()].sort((a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime());
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<InstanceExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Instances ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => {
        console.error('Fetch instances error:', err);
        return of([]);
      }),
    );
  }

  create(instance: Instance): Observable<InstanceExtended> {
    return this.http.post<any>(`${this.API}`, instance).pipe(
      map((res) => this.normalize(res.Instance ?? res)),
      tap((i) => {
        this.merge([i]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => {
        console.error('Create instance error:', err);
        throw err;
      }),
    );
  }

  getByID(id: string): Observable<InstanceExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Instance ?? res)),
      tap((i) => this.merge([i])),
      catchError((err) => {
        console.error('Get instance error:', err);
        throw err;
      }),
    );
  }

  update(id: string, instance: Instance): Observable<InstanceExtended> {
    return this.http.put<any>(`${this.API}/${id}`, instance).pipe(
      map((res) => this.normalize(res.Instance ?? res)),
      tap((i) => this.merge([i])),
      catchError((err) => {
        console.error('Update instance error:', err);
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<Instance>): Observable<InstanceExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Instance ?? res)),
      tap((i) => this.merge([i])),
      catchError((err) => {
        console.error('Patch instance error:', err);
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        const filtered = this.subject.value.filter((i) => i.InstanceID !== id);
        this.subject.next(filtered);
      }),
      catchError((err) => {
        console.error('Delete instance error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): InstanceExtended | undefined {
    return this.subject.value[this.currentIndex];
  }

  next(): InstanceExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): InstanceExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): InstanceExtended | undefined {
    const index = this.subject.value.findIndex((i) => i.InstanceID === id);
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
