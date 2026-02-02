export interface Post {
  PostID: string;
  PostUserID: string;
  PostUserName: string;
  PostUserAvatar: string;
  PostBody: string;
  PostDate: string;
}

export interface PostResponse {
  Posts: Post[];
}