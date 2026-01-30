import { EnumCategory } from "../catagoryTypes/catagory.types";

export interface Stream {
  StreamPerformerID: string;
  StreamTitle: string;
  StreamAccessTier: number;
  StreamCategory: EnumCategory;
  StreamHashtags: string[];
  StreamVisibility: boolean;
}

export interface StreamExtended extends Stream {
  StreamID: string;
  StreamPerformerTag: string;
  StreamPerformerBio: string;
  StreamPerformerAvatar: string;
  StreamDate: string;
}

export interface StreamResponse {
  Streams: StreamExtended[];
}

