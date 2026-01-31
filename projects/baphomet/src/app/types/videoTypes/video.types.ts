import { EnumCategory } from "../catagoryTypes/catagory.types";

export interface VideoFilters {
  VideoCategory: EnumCategory;
  VideoHashtag?: string[];
  VideoPerformerID: string;
  VideoFrom?: string;
  VideoTo?: string;
}

export interface Video {
  VideoID: string;
  VideoPerformerID: string;
  VideoPerformerTag: string;
  VideoPerformerBio?: string;
  VideoPerformerAvatar?: string;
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