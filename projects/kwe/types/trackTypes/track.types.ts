export interface Track {
  TrackUserID: string;
  TrackAlbumID: string;
  TrackTitle: string;
  TrackInfo: string[];
  TrackFilename: string;
  TrackDate: string;
}

export interface TrackExtended extends Track {
  TrackID: string;
}

export interface TracksResponse {
  Tracks: TrackExtended[];
}
