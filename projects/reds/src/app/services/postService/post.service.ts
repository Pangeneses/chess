import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { io, Socket } from 'socket.io-client';

import { environment } from '@kwe/environments/environment';

export interface Post {
  PostID: string;
  PostUserID: string;
  PostUserName: string;
  PostUserAvatar: string;
  PostBody: string;
  PostDate: string;
}

@Injectable({ providedIn: 'root' })
export class PostService {

  readonly endpoints = environment.endpoints;

  /* ===============================
     STATE
     =============================== */

  private readonly postsSubject = new BehaviorSubject<Post[]>([]);
  public readonly posts$ = this.postsSubject.asObservable();

  private socket?: Socket;

  constructor(private http: HttpClient) { }

  /* ===============================
     NORMALIZATION
     =============================== */

  private normalizePost(data: any): Post {
    return {
      PostID: data.PostID ?? '',
      PostUserID: data.PostUserID ?? '',
      PostUserName: data.PostUserName ?? '',
      PostUserAvatar: data.PostUserAvatar ?? '',
      PostBody: data.PostBody ?? '',
      PostDate: data.PostDate ?? '',
    };
  }

  /* ===============================
     SNAPSHOT (HTTP)
     =============================== */

  fetchPosts(postIDs: string[]): Observable<boolean> {
    let params = new HttpParams();

    postIDs?.forEach(id => {
      if (id?.trim()) params = params.append('PostIDs', id.trim());
    });

    return this.http
      .get<Post[]>(`${this.endpoints.cerberus.baseV1}/posts/batch`, { params })
      .pipe(
        map((res: Post[] | { Posts: Post[] }) => {
          const posts = Array.isArray(res) ? res : res?.Posts;
          if (!Array.isArray(posts)) throw new Error('Invalid posts payload');

          const normalized = posts.map(p => this.normalizePost(p));
          if (normalized.length) this.mergePosts(normalized);

          return normalized.length > 0;
        })
      );
  }

  newReply(payload: any): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/posts`, payload);
  }

  /* ===============================
     REALTIME (SOCKET)
     =============================== */

  connect(): void {
    if (this.socket) return;

    this.socket = io(this.endpoints.reds.app, {
      transports: ['websocket'],
    });

    this.socket.on('newPost', (data: any) => {
      const post = this.normalizePost(data);
      this.mergePost(post);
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

  /* ===============================
     MERGE / RACE CONTROL
     =============================== */

  private mergePost(post: Post): void {
    const current = this.postsSubject.value;
    const index = current.findIndex(p => p.PostID === post.PostID);

    const next =
      index >= 0
        ? current.map(p => (p.PostID === post.PostID ? post : p))
        : [...current, post];

    this.postsSubject.next(this.sortPosts(next));
  }

  private mergePosts(posts: Post[]): void {
    const map = new Map<string, Post>();

    for (const p of this.postsSubject.value) map.set(p.PostID, p);
    for (const p of posts) map.set(p.PostID, p);

    this.postsSubject.next(this.sortPosts([...map.values()]));
  }

  private sortPosts(posts: Post[]): Post[] {
    return [...posts].sort(
      (a, b) => +new Date(a.PostDate) - +new Date(b.PostDate)
    );
  }


  /* ===============================
     RESET
     =============================== */

  clearPosts(): void {
    localStorage.removeItem('posts');
    this.postsSubject.next([]);
  }

  getCurrentPosts(): Post[] {
    return this.postsSubject.value;
  }

  getPostByID(postID: string): Post | null {
    return this.postsSubject.value.find(p => p.PostID === postID) ?? null;
  }
}
