import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { io, Socket } from 'socket.io-client';

import { environment } from '@kwe/environments/environment';

import { Post, PostExtended, PostResponse } from '@kwe/types/postTypes/post.types';

@Injectable({ providedIn: 'root' })
export class PostService {
  readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'posts_v1';

  private readonly postsSubject = new BehaviorSubject<PostExtended[]>([]);
  public readonly posts$ = this.postsSubject.asObservable();

  private activeFilterKey = '';

  private socket?: Socket;

  constructor(private http: HttpClient) {
    this.restore();
  }

  /* ---------- persistence ---------- */

  private restore(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.postsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.postsSubject.next([]);
    }
  }

  private persist(list: PostExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearPosts(): void {
    localStorage.removeItem('post');
    this.postsSubject.next([]);
  }

  getPosts(): PostExtended[] {
    return this.postsSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize(data: any): PostExtended {
    return {
      PostID: data.PostID ?? '',
      PostUserID: data.PostUserID ?? '',
      PostUserName: data.PostUserName ?? '',
      PostUserAvatar: data.PostUserAvatar ?? '',
      PostBody: data.PostBody ?? '',
      PostDate: data.PostDate ?? '',
    };
  }

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearPosts();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: PostExtended[]): void {
    const map = new Map<string, PostExtended>();

    [...this.postsSubject.value, ...incoming].forEach((t) => map.set(t.PostID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.PostDate).getTime() - new Date(a.PostDate).getTime(),
    );

    this.persist(merged);
    this.postsSubject.next(merged);
  }

  private sortPosts(posts: PostExtended[]): PostExtended[] {
    return [...posts].sort((a, b) => +new Date(a.PostDate) - +new Date(b.PostDate));
  }

  /* ---------- chunk fetch ---------- */

  fetchPosts(postIDs: string[]): Observable<PostExtended[]> {
    let params = new HttpParams();

    postIDs?.forEach((id) => {
      if (id?.trim()) params = params.append('PostIDs', id.trim());
    });

    return this.http
      .get<PostResponse>(`${this.endpoints.cerberus.baseV1}/post/batch`, { params })
      .pipe(
        map((res: PostResponse) => {
          const posts = res?.Posts;
          if (!Array.isArray(posts)) throw new Error('Invalid post payload');

          const normalized = posts.map((p) => this.normalize(p));

          if (normalized.length) {
            const sorted = this.sortPosts(normalized);
            this.merge(sorted);
          }

          return normalized;
        }),
      );
  }

  /* ---------- single ---------- */

  newReply(payload: any): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/post`, payload);
  }

  /* ---------- live ---------- */

  connect(): void {
    if (this.socket) return;

    this.socket = io(this.endpoints.reds.app, {
      transports: ['websocket'],
    });

    this.socket.on('newPost', (data: any) => {
      const post = this.normalize(data);

      this.merge([post]); 
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = undefined;
  }

  joinPost(postID: string): void {
    if (!this.socket) return;
    this.socket.emit('joinPost', postID);
  }

  leavePost(postID: string): void {
    if (!this.socket) return;
    this.socket.emit('leavePost', postID);
  }

  getPostByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.cerberus.baseV1}/post/${id}`);
  }

  newPost(post: PostExtended): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/post`, post);
  }
}
