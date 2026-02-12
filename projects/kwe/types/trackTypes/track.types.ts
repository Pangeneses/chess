import { MediaMetadata } from "../mediaTypes/media.types";

export interface Track {
  TrackUserID: string;
  TrackNumber: number;
  TrackAlbumID: string;
  TrackTitle: string;
  TrackFilename: string;
  TrackContainer: MediaMetadata;
  TrackDate: string;
}

export interface TrackExtended extends Track {
  TrackID: string;
}

export interface TracksResponse {
  Tracks: TrackExtended[];
}
