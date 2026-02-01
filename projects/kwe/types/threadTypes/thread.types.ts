import { EnumCategory } from "../enumTypes/enum.types";

export interface Thread {
  ThreadID: string;
  ThreadUserID: string;
  ThreadUserName: string;
  ThreadUserAvatar: string;
  ThreadTitle: string;
  ThreadBody: string;
  ThreadPosts: string[];
  ThreadDate: string;
  ThreadAccess: number;
  ThreadCategory: EnumCategory;
  ThreadHashtags: string[];
}

export interface ThreadsResponse {
  Threads: Thread[];
}