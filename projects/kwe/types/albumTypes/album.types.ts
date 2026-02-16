import { CategoryFilter } from '../enumTypes/enum.types';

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
  TrackContainer: MediaMetadata;
  TrackDate: string;
}

export interface TrackExtended extends Track {
  TrackID: string;
}

export interface Album {
  AlbumUserID: string;
  AlbumCover: string;
  AlbumTitle: string;
  AlbumCredits: CreatorCredit[];
  AlbumTracks: Track[];
  AlbumCategory: CategoryFilter;
  AlbumHashtags: string[];
  AlbumDate: string;
  AlbumVisibility: boolean;
}

export interface AlbumExtended {
  AlbumID: string;
  AlbumUserID: string;
  AlbumCover: string;
  AlbumTitle: string;
  AlbumCredits: CreatorCredit[];
  AlbumTracks: TrackExtended[];
  AlbumCategory: CategoryFilter;
  AlbumHashtags: string[];
  AlbumDate: string;
  AlbumVisibility: boolean;
}

export interface AlbumsResponse {
  Albums: AlbumExtended[];
}

import { MediaMetadata } from "../mediaTypes/media.types";

export interface TrackExtended extends Track {
  TrackID: string;
}

export interface TracksResponse {
  Tracks: TrackExtended[];
}