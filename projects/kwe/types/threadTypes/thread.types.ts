import { CategoryFilter } from '../../types/enumTypes/enum.types';

export interface Thread {
  ThreadUserID: string;
  ThreadTitle: string;
  ThreadBody: string;
  ThreadPosts: string[];
  ThreadDate: string;
  ThreadAccess: number;
  ThreadCategory: CategoryFilter,
  ThreadHashtags: string[];
  ThreadVisibility: boolean;
}

export interface ThreadExtended extends Thread {
  ThreadID: string;
  ThreadUsername: string;
  ThreadAvatar: string;
}

export interface ThreadsResponse {
  Threads: ThreadExtended[];
}
