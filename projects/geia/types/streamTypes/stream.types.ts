import { CategoryFilter } from '../../types/enumTypes/enum.types';

export interface Stream {
  StreamUserID: string;
  StreamTitle: string;
  StreamPlot: string;
  StreamDate: string;
  StreamCategory: CategoryFilter;
  StreamHashtags: string[];
  StreamFilename?: string;
  StreamVisibility: boolean;
}

export interface StreamExtended extends Stream {
  StreamID: string;
  StreamUsername: string;
  StreamAvatar: string;
  StreamUserBio: string;
  isLive: boolean;
  mediasoupStreamId?: string;
  StreamEndedAt?: string;
}

export interface StreamsResponse {
  Streams: StreamExtended[];
}
