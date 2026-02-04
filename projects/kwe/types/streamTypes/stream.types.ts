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

export interface Stream {
  StreamID: string;
  StreamUserID: string;
  StreamTitle: string;
  StreamAccessTier: number;
  StreamCategory: CatagoryEnum;
  StreamSubcategory?:
    | NewsEnum
    | AcademiaEnum
    | ScienceEnum
    | ArtsEnum
    | EntertainmentEnum
    | RedDragonSociety
    | HouseOfRedDragon;
  StreamHashtags: string[];
  StreamVisibility: boolean;
}

export interface StreamExtended extends Stream {
  StreamUserTag: string;
  StreamUserBio: string;
  StreamUserAvatar: string;
  StreamDate: string;
}

export interface StreamResponse {
  Streams: StreamExtended[];
}
