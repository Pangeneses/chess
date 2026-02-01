import { EnumCategory } from '../enumTypes/enum.types';

export interface VideoFilters {
  VideoCategory: EnumCategory;
  VideoHashtag?: string[];
  VideoUserID: string;
  VideoFrom?: string;
  VideoTo?: string;
}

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
