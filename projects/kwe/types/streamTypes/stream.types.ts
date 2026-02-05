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
  StreamUserID: string;
  StreamTitle: string;
  StreamPlot: string;
  StreamAccessTier: number;
  StreamDate: string;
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
  StreamID: string;
  StreamUsername: string;
  StreamUserBio: string;
  StreamUserAvatar: string;
}

export interface StreamsResponse {
  Streams: StreamExtended[];
}
