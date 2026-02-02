import { EnumCategory } from '../enumTypes/enum.types';

export interface Video {
  VideoID: string;
  VideoUserID: string;
  VideoTitle: string;
  VideoDate: string;
  VideoAccessTier: number;
  VideoCategory: string;
  VideoHashtags?: string[];
  VideoVisibility: boolean;
  VideoPath: string;
  VideoThumbnail?: string;
  VideoDuration?: number;
}

export interface VideoExtended extends Video {
  VideoUserTag?: string;
  VideoUserBio?: string;
  VideoUserAvatar?: string;
}

export interface VideosResponse {
  Videos: VideoExtended[];  
}
