import { CategoryFilter } from '../enumTypes/enum.types';
import { MultiMediaMetadata } from '../../types/mediaTypes/media.types';

export interface CreatorCredit {
  _id: number; 
  title: string; 
  credit: string;
}

export interface Track {
  TrackUserID: string;
  TrackAlbumID: string;
  TrackNumber: number;
  TrackTitle: string;
  TrackFilename: string;
  TrackContainer: MultiMediaMetadata;
  TrackDate: string;
}

export interface TrackExtended extends Track {
  TrackID: string;
}

export interface TracksResponse {
  Tracks: TrackExtended[];
}

export interface Album {
  AlbumUserID: string;
  AlbumCover: string;
  AlbumTitle: string;
  AlbumCredits: CreatorCredit[];
  AlbumCategory: CategoryFilter;
  AlbumHashtags: string[];
  AlbumDate: string;
  AlbumVisibility: boolean;
}

export interface AlbumExtended extends Album {
  AlbumID: string;
  AlbumArtist: string;
}

export interface AlbumsResponse {
  Albums: AlbumExtended[];
}