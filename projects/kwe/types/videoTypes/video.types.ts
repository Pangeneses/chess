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
  VideoID: string;
  VideoUserID: string;
  VideoUserName: string;
  VideoUserBio?: string;
  VideoUserAvatar: string;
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
  VideoHashtags?: string[];
  VideoVisibility: boolean;
}

export interface VideosResponse {
  Videos: Video[];
}
