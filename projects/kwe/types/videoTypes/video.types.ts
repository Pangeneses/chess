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

export interface Video {
  VideoUserID: string;
  VideoTitle: string;
  VideoPlot: string;
  VideoDate: string;
  VideoAccess: number;
  VideoThumbnail?: string;
  VideoDuration?: number;
  VideoCategory: CatagoryEnum;
  VideoSubcategory?:
    | NewsEnum
    | AcademiaEnum
    | ScienceEnum
    | ArtsEnum
    | EntertainmentEnum
    | RedDragonSociety
    | HouseOfRedDragon;
  VideoHashtags: string[];
  VideoVisibility: boolean;
}

export interface VideoExtended extends Video {
  VideoID: string;
  VideoUsername: string;
  VideoUserAvatar: string;
  VideoUserBio: string;
}

export interface VideosResponse {
  Videos: VideoExtended[];
}
