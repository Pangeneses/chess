import { CategoryFilter } from '../../types/enumTypes/enum.types';

export interface Stream {
  StreamUserID: string;
  StreamTitle: string;
  StreamPlot: string;
  StreamAccessTier: number;
  StreamDate: string;
  StreamCategory: CategoryFilter;
  StreamHashtags: string[];
  StreamVisibility: boolean;
}

export interface StreamExtended extends Stream {
  StreamID: string;
  StreamUsername: string;
  StreamUserBio: string;
  StreamUserAvatar: string;
}

export interface StreamsResponse {
  Streams: StreamExtended[];
}
