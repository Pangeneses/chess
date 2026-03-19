export interface Post {
  PostUserID: string;
  PostBody: string;
  PostDate: string;
}

export interface PostExtended extends Post {
  PostID: string;
  PostUsername: string;
  PostAvatar: string;
}

export interface PostsResponse {
  Posts: PostExtended[];
}
