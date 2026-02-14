export interface Artist {
  UserID: string;
  Name: string;
  ABanner: string;
  About: string;
  Location: string;  
}

export interface ArtistExtended extends Artist {
  ArtistID: string;
}