import { EnumCategory } from '../enumTypes/enum.types';

export interface Stream {
  StreamUserID: string;
  StreamTitle: string;
  StreamAccessTier: number;
  StreamCategory: EnumCategory;
  StreamHashtags: string[];
  StreamVisibility: boolean;
}

export interface StreamExtended extends Stream {
  StreamID: string;
  StreamUserTag: string;
  StreamUserBio: string;
  StreamUserAvatar: string;
  StreamDate: string;
}

export interface StreamResponse {
  Streams: StreamExtended[];
}
