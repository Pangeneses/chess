import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Surface, SurfaceExtended } from '../../../types/backBufferTypes/surfaceType/surface.type';

@Injectable({ providedIn: 'root' })
export class SurfaceService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/surface';

  private subject = new BehaviorSubject<SurfaceExtended[]>([]);
  readonly surfaces$ = this.subject.asObservable();

  schemaID = '';

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Surface = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(surface?: SurfaceExtended): FormGroup {
    return this.fb.group({
      SchemaID:             [this.schemaID],
      SurfaceID:            [surface?.SurfaceID ?? ''],
      SwapchainFormat:      [surface?.SwapchainFormat ?? 0],
      SwapchainExtentWidth: [surface?.SwapchainExtentWidth ?? 0],
      SwapchainExtentHeight:[surface?.SwapchainExtentHeight ?? 0],
      PresentModeCount:     [surface?.PresentModeCount ?? 0],
      SwapChainPresentMode: [surface?.SwapChainPresentMode ?? []],
      MinImageCount:        [surface?.MinImageCount ?? 0],
      ImageFormat:          [surface?.ImageFormat ?? 0],
      ImageColorSpace:      [surface?.ImageColorSpace ?? 0],
      ImageExtentWidth:     [surface?.ImageExtentWidth ?? 0],
      ImageExtentHeight:    [surface?.ImageExtentHeight ?? 0],
      ImageArrayLayers:     [surface?.ImageArrayLayers ?? 0],
      Image:                [surface?.Image ?? 0],
      ImageSharingMode:     [surface?.ImageSharingMode ?? 0],
      PreTransform:         [surface?.PreTransform ?? 0],
      CompositeAlpha:       [surface?.CompositeAlpha ?? 0],
      ImagePresentMode:     [surface?.ImagePresentMode ?? 0],
      Clipped:              [surface?.Clipped ?? false],
      ViewType:             [surface?.ViewType ?? 0],
      Format:               [surface?.Format ?? 0],
      R:                    [surface?.R ?? 0],
      G:                    [surface?.G ?? 0],
      B:                    [surface?.B ?? 0],
      A:                    [surface?.A ?? 0],
      AspectMask:           [surface?.AspectMask ?? 0],
      BaseMipLevel:         [surface?.BaseMipLevel ?? 0],
      LevelCount:           [surface?.LevelCount ?? 0],
      BaseArrayLayer:       [surface?.BaseArrayLayer ?? 0],
      LayerCount:           [surface?.LayerCount ?? 0],
      Comments:             [surface?.Comments ?? ''],
      CreatedDate:          [surface?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): SurfaceExtended => ({
    SchemaID:             this.schemaID,
    SurfaceID:            data.SurfaceID ?? data._id ?? '',
    SwapchainFormat:      data.SwapchainFormat ?? 0,
    SwapchainExtentWidth: data.SwapchainExtentWidth ?? 0,
    SwapchainExtentHeight:data.SwapchainExtentHeight ?? 0,
    PresentModeCount:     data.PresentModeCount ?? 0,
    SwapChainPresentMode: Array.isArray(data.SwapChainPresentMode) ? data.SwapChainPresentMode : [],
    MinImageCount:        data.MinImageCount ?? 0,
    ImageFormat:          data.ImageFormat ?? 0,
    ImageColorSpace:      data.ImageColorSpace ?? 0,
    ImageExtentWidth:     data.ImageExtentWidth ?? 0,
    ImageExtentHeight:    data.ImageExtentHeight ?? 0,
    ImageArrayLayers:     data.ImageArrayLayers ?? 0,
    Image:                data.Image ?? 0,
    ImageSharingMode:     data.ImageSharingMode ?? 0,
    PreTransform:         data.PreTransform ?? 0,
    CompositeAlpha:       data.CompositeAlpha ?? 0,
    ImagePresentMode:     data.ImagePresentMode ?? 0,
    Clipped:              data.Clipped ?? false,
    ViewType:             data.ViewType ?? 0,
    Format:               data.Format ?? 0,
    R:                    data.R ?? 0,
    G:                    data.G ?? 0,
    B:                    data.B ?? 0,
    A:                    data.A ?? 0,
    AspectMask:           data.AspectMask ?? 0,
    BaseMipLevel:         data.BaseMipLevel ?? 0,
    LevelCount:           data.LevelCount ?? 0,
    BaseArrayLayer:       data.BaseArrayLayer ?? 0,
    LayerCount:           data.LayerCount ?? 0,
    Comments:             data.Comments ?? '',
    CreatedDate:          data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: SurfaceExtended[]): void {
    const map = new Map<string, SurfaceExtended>();
    [...this.subject.value, ...incoming].forEach((s) => {
      if (s.SurfaceID) map.set(s.SurfaceID, s);
    });
    const merged = [...map.values()].sort(
      (a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime()
    );
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<SurfaceExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Surfaces ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => { console.error('Fetch surfaces error:', err); return of([]); })
    );
  }

  create(surface: Surface): Observable<SurfaceExtended> {
    return this.http.post<any>(`${this.API}`, surface).pipe(
      map((res) => this.normalize(res.Surface ?? res)),
      tap((s) => {
        this.merge([s]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => { console.error('Create surface error:', err); throw err; })
    );
  }

  getByID(id: string): Observable<SurfaceExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Surface ?? res)),
      tap((s) => this.merge([s])),
      catchError((err) => { console.error('Get surface error:', err); throw err; })
    );
  }

  update(id: string, surface: Surface): Observable<SurfaceExtended> {
    return this.http.put<any>(`${this.API}/${id}`, surface).pipe(
      map((res) => this.normalize(res.Surface ?? res)),
      tap((s) => this.merge([s])),
      catchError((err) => { console.error('Update surface error:', err); throw err; })
    );
  }

  patch(id: string, updates: Partial<Surface>): Observable<SurfaceExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Surface ?? res)),
      tap((s) => this.merge([s])),
      catchError((err) => { console.error('Patch surface error:', err); throw err; })
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        const filtered = this.subject.value.filter((s) => s.SurfaceID !== id);
        this.subject.next(filtered);
      }),
      catchError((err) => { console.error('Delete surface error:', err); throw err; })
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(surface: SurfaceExtended): void { this.merge([surface]); }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((s) => s.SurfaceID !== id));
  }

  updateInState(id: string, updates: Partial<SurfaceExtended>): void {
    this.subject.next(this.subject.value.map((s) => s.SurfaceID === id ? { ...s, ...updates } : s));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): SurfaceExtended | undefined { return this.subject.value[this.currentIndex]; }

  next(): SurfaceExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): SurfaceExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): SurfaceExtended | undefined {
    const index = this.subject.value.findIndex((s) => s.SurfaceID === id);
    if (index !== -1) this.currentIndex = index;
    return this.current();
  }

  get count(): number { return this.subject.value.length; }
  get index(): number { return this.currentIndex; }
}