import { EnumCategory } from '../enumTypes/enum.types';

export interface Video {
  VideoID: string;
  VideoUserID: string;
  VideoUserTag: string;
  VideoUserBio?: string;
  VideoUserAvatar?: string;
  VideoTitle: string;
  VideoDate: string;
  VideoAccessTier: number;
  VideoCategory: EnumCategory;
  VideoHashtags: string[];
  VideoFile: string;
  VideoVisibility: boolean;
}

export interface VideosResponse {
  Videos: Video[];
}
