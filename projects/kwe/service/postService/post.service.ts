import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { io, Socket } from 'socket.io-client';

import { environment } from '@kwe/environments/environment';

import { Post } from '@kwe/types/postTypes/post.types';

@Injectable({ providedIn: 'root' })
export class PostService {
  readonly endpoints = environment.endpoints;

  private readonly postSubject = new BehaviorSubject<Post[]>([]);
  public readonly post$ = this.postSubject.asObservable();

  private socket?: Socket;

  constructor(private http: HttpClient) {}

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

  fetchPost(postIDs: string[]): Observable<boolean> {
    let params = new HttpParams();

    postIDs?.forEach((id) => {
      if (id?.trim()) params = params.append('PostIDs', id.trim());
    });

    return this.http.get<Post[]>(`${this.endpoints.cerberus.baseV1}/post/batch`, { params }).pipe(
      map((res: Post[] | { Post: Post[] }) => {
        const post = Array.isArray(res) ? res : res?.Post;
        if (!Array.isArray(post)) throw new Error('Invalid post payload');

        const normalized = post.map((p) => this.normalizePost(p));
        if (normalized.length) this.mergePost(normalized);

        return normalized.length > 0;
      }),
    );
  }

  newReply(payload: any): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/post`, payload);
  }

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

  private mergePost(post: Post): void {
    const current = this.postSubject.value;
    const index = current.findIndex((p) => p.PostID === post.PostID);

    const next =
      index >= 0 ? current.map((p) => (p.PostID === post.PostID ? post : p)) : [...current, post];

    this.postSubject.next(this.sortPost(next));
  }

  private mergePost(post: Post[]): void {
    const map = new Map<string, Post>();

    for (const p of this.postSubject.value) map.set(p.PostID, p);
    for (const p of post) map.set(p.PostID, p);

    this.postSubject.next(this.sortPost([...map.values()]));
  }

  private sortPost(post: Post[]): Post[] {
    return [...post].sort((a, b) => +new Date(a.PostDate) - +new Date(b.PostDate));
  }

  clearPost(): void {
    localStorage.removeItem('post');
    this.postSubject.next([]);
  }

  getCurrentPost(): Post[] {
    return this.postSubject.value;
  }

  getPostByID(postID: string): Post | null {
    return this.postSubject.value.find((p) => p.PostID === postID) ?? null;
  }
}
