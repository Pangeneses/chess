import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { CategoryEnum } from '../../types/enum/enum.types';
import {
  HtmlDocument,
  HtmlDocumentExtended,
  HtmlDocumentsResponse,
} from '../../types/document/document.types';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  readonly API = environment.endpoints.cerberus.baseV1 + '/document';

  private subject = new BehaviorSubject<HtmlDocumentExtended[]>([]);
  readonly documents$ = this.subject.asObservable();

  constructor(private http: HttpClient) {}

  private normalize = (d: any): HtmlDocumentExtended => ({
    DocumentID: d._id ?? '',
    userID: d.userID ?? '',
    info: d.info ?? '',
    title: d.title ?? '',
    highlight: d.highlight ?? false,
    category: d.category ?? 'Highlight',
    subcategory: d.subcategory ?? 'All',
    html: d.html ?? '',
    css: d.css ?? '',
    img: Array.isArray(d.img) ? d.img : [],
    video: Array.isArray(d.video) ? d.video : [],
    draft: d.draft ?? true,
    CreatedDate: d.CreatedDate ?? new Date().toISOString(),
  });

  private merge(incoming: HtmlDocumentExtended[]): void {
    const map = new Map<string, HtmlDocumentExtended>();
    [...this.subject.value, ...incoming].forEach((d) => map.set(d.DocumentID, d));
    const merged = [...map.values()].sort(
      (a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime(),
    );
    this.subject.next(merged);
  }

  fetch(
    vendorID?: string | undefined,
    highlight?: boolean,
    category?: CategoryEnum,
    subcategory?: string,
    from?: string,
    to?: string,
  ): Observable<HtmlDocumentExtended[]> {
    let params = new HttpParams();
    if (vendorID) params = params.set('userID', vendorID);
    if (highlight) params = params.set('highlight', highlight);
    if (category) params = params.set('category', category);
    if (subcategory && subcategory !== 'All') params = params.set('subcategory', subcategory);
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);

    return this.http.get<HtmlDocumentsResponse>(`${this.API}/fetch`, { params }).pipe(
      map((res) => res.Documents.map(this.normalize)),
      tap((list) => {
        this.subject.next(list);
      }),
      catchError(() => of([])),
    );
  }

  drafts(
    userID: string,
    highlight?: boolean,
    category?: CategoryEnum,
    subcategory?: string,
    from?: string,
    to?: string,
  ): Observable<HtmlDocumentExtended[]> {
    let params = new HttpParams();

    params = params.set('userID', userID);

    if (highlight) params = params.set('highlight', highlight);
    if (category) params = params.set('category', category);
    if (subcategory) params = params.set('subcategory', subcategory);
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);

    return this.http.get<HtmlDocumentsResponse>(`${this.API}/drafts`, { params }).pipe(
      map((res) => res.Documents.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError(() => of([])),
    );
  }

  getByID(id: string): Observable<HtmlDocumentExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Document)),
      tap((d) => this.merge([d])),
      catchError((err) => {
        throw err;
      }),
    );
  }

  create(doc: HtmlDocument): Observable<HtmlDocumentExtended> {
    return this.http.post<any>(`${this.API}`, doc).pipe(
      map((res) => this.normalize(res.Document)),
      tap((d) => this.merge([d])),
      catchError((err) => {
        throw err;
      }),
    );
  }

  update(id: string, doc: HtmlDocument): Observable<HtmlDocumentExtended> {
    return this.http.put<any>(`${this.API}/${id}`, doc).pipe(
      map((res) => this.normalize(res.Document)),
      tap((d) => this.merge([d])),
      catchError((err) => {
        throw err;
      }),
    );
  }

  patch(id: string, updates: Partial<HtmlDocument>): Observable<HtmlDocumentExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Document)),
      tap((d) => this.merge([d])),
      catchError((err) => {
        throw err;
      }),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => this.subject.next(this.subject.value.filter((d) => d.DocumentID !== id))),
      catchError((err) => {
        throw err;
      }),
    );
  }

  get documents(): HtmlDocumentExtended[] {
    return this.subject.value;
  }
  get count(): number {
    return this.subject.value.length;
  }
}
