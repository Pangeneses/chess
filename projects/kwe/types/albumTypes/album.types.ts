import { CategoryFilter } from '../enumTypes/enum.types';

export interface Album {
  AlbumUserID: string;
  AlbumBandName: string;
  AlbumCover: string;
  AlbumTitle: string;
  AlbumCredits: { title: string, credit: string }[];
  AlbumTracks: string[];
  AlbumDate: string;
  AlbumCategory: CategoryFilter;
  AlbumHashtags: string[];
  AlbumVisibility: boolean;
}

export interface AlbumExtended extends Album {
  AlbumID: string;
  AlbumUsername: string;
}

export interface AlbumsResponse {
  Albums: AlbumExtended[];
}
