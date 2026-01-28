import { EnumCategory } from "../catagoryTypes/catagory.types";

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