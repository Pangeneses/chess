export interface Post {
  PostUserID: string;
  PostBody: string;
  PostDate: string;
}

export interface PostExtended extends Post {
  PostID: string;
  PostUserName: string;
  PostUserAvatar: string;
}

export interface PostResponse {
  Posts: PostExtended[];
}