import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { io, Socket } from 'socket.io-client';

import { environment } from '@kwe/environments/environment';

import { Post, PostResponse } from '@kwe/types/postTypes/post.types';

@Injectable({ providedIn: 'root' })
export class PostService {
  readonly endpoints = environment.endpoints;

  private readonly postsSubject = new BehaviorSubject<Post[]>([]);
  public readonly posts$ = this.postsSubject.asObservable();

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

  fetchPosts(postIDs: string[]): Observable<Post[]> {
    let params = new HttpParams();
  console.log('fetchPosts called with:', postIDs);
  console.log('postIDs type:', typeof postIDs);
  console.log('postIDs isArray:', Array.isArray(postIDs));

    postIDs?.forEach((id) => {
      if (id?.trim()) params = params.append('PostIDs', id.trim());
    });

    return this.http.get<PostResponse>(`${this.endpoints.cerberus.baseV1}/post/batch`, { params }).pipe(
      map((res: PostResponse) => {
        const posts = res?.Posts;
        if (!Array.isArray(posts)) throw new Error('Invalid post payload');

        const normalized = posts.map((p) => this.normalizePost(p));
        if (normalized.length) this.mergePosts(normalized);

        return normalized; 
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
    const current = this.postsSubject.value;
    const index = current.findIndex((p) => p.PostID === post.PostID);

    const next =
      index >= 0 ? current.map((p) => (p.PostID === post.PostID ? post : p)) : [...current, post];

    this.postsSubject.next(this.sortPosts(next));
  }

  private mergePosts(posts: Post[]): void {
    const map = new Map<string, Post>();

    for (const p of this.postsSubject.value) map.set(p.PostID, p);
    for (const p of posts) map.set(p.PostID, p);

    this.postsSubject.next(this.sortPosts([...map.values()]));
  }

  private sortPosts(posts: Post[]): Post[] {
    return [...posts].sort((a, b) => +new Date(a.PostDate) - +new Date(b.PostDate));
  }

  clearPosts(): void {
    localStorage.removeItem('post');
    this.postsSubject.next([]);
  }

  getCurrentPosts(): Post[] {
    return this.postsSubject.value;
  }

  getPostByID(postID: string): Post | null {
    return this.postsSubject.value.find((p) => p.PostID === postID) ?? null;
  }
}