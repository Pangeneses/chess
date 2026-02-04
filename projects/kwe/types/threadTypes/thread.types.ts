import {
  CatagoryEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  EntertainmentEnum,
  RedDragonSociety,
  HouseOfRedDragon,
} from '../enumTypes/enum.types';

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
  ThreadCategory: CatagoryEnum;
  ThreadSubcategory?:
    | NewsEnum
    | AcademiaEnum
    | ScienceEnum
    | ArtsEnum
    | EntertainmentEnum
    | RedDragonSociety
    | HouseOfRedDragon;
  ThreadHashtags: string[];
  ThreadVisibility: boolean;
}

export interface ThreadResponse {
  Threads: Thread[];
}
