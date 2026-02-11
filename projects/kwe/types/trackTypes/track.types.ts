export interface Track {
  TrackUserID: string;
  TrackAlbumID: string;
  TrackURL: string;
  TrackInfo: string[];
  TrackDate: string;
}

export interface TrackExtended extends Track {
  TrackID: string;
}

export interface TracksResponse {
  Tracks: TrackExtended[];
}
