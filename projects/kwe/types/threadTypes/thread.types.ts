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
  ThreadUserID: string;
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

export interface ThreadExtended extends Thread {
  ThreadID: string;
  ThreadUserName: string;
  ThreadUserAvatar: string;
}

export interface ThreadResponse {
  Threads: ThreadExtended[];
}
