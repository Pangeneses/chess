import { CategoryFilter } from '../enumTypes/enum.types';

export interface Video {
  VideoUserID: string;
  VideoTitle: string;
  VideoPlot: string;
  VideoDate: string;
  VideoCategory: CategoryFilter;
  VideoHashtags: string[];
  VideoFilename: string;
  VideoVisibility: boolean;
}

export interface VideoExtended extends Video {
  VideoID: string;
  VideoUsername: string;
  VideoAvatar: string;
  VideoUserBio: string;
}

export interface VideosResponse {
  Videos: VideoExtended[];
}
