export enum RoleEnum {
  Unauthorized = 'Unauthorized',
  Guest = 'Guest',
  BannedUser = 'Banned User',
  SuspendedUser = 'Suspended User',
  NewUser = 'New User',
  ActiveUser = 'Active User',
  InactiveUser = 'Inactive User',
  Creator = 'Creator',
  Admin = 'Admin',
  Baphomet = 'Baphomet',
}

export enum CategoryEnum {
  Unspecified = 'Unspecified',
  News = 'News',
  Academia = 'Academia',
  Science = 'Science',
  Arts = 'Arts',
  Music = 'Music',
  Entertainment = 'Entertainment',
  Artist = 'Artist',
  Shop = 'Shop',
  landing = 'Machine',
  machine = 'House of Red Dragon',
}

export enum UnspecifiedEnum {
  Unspecified = 'Unspecified',
}

export enum NewsEnum {
  Unspecified = 'Unspecified',
  LocalNews = 'Local News',
  GlobalNews = 'Global News',
  Business = 'Business',
  Economics = 'Economics',
  Law = 'Law',
  PoliticalSci = 'Political Science',
  SocialSci = 'Social Science',
  DataSci = 'Data Science',
}

export enum AcademiaEnum {
  Unspecified = 'Unspecified',
  Philosophy = 'Philosophy',
  Theology = 'Theology',
  History = 'History',
  Archeology = 'Archeology',
  Anthropology = 'Anthropology',
  Languages = 'Languages',
  Pedagogy = 'Pedagogy',
  Trades = 'Trades',
}

export enum ScienceEnum {
  Unspecified = 'Unspecified',
  Medicine = 'Medicine',
  Biology = 'Biology',
  Chemistry = 'Chemistry',
  Physics = 'Physics',
  Math = 'Math',
  Climatology = 'Climatology',
  Astronomy = 'Astronomy',
  MechanicalEng = 'Mechanical Engineering',
  ElectricalEng = 'Electrical Engineering',
  SoftwareEng = 'Software Engineering',
}

export enum ArtsEnum {
  Unspecified = 'Unspecified',
  Theater = 'Theater',
  FineArt = 'Fine Art',
  ArtHistory = 'Art History',
  Literature = 'Literature',
  Crafting = 'Crafting',
}

export enum MusicEnum {
  Unspecified = 'Unspecified',

  // Classical / Stage / Score
  Classical = 'Classical',
  Opera = 'Opera',
  Stage = 'Stage',
  Soundtrack = 'Soundtrack',
  Score = 'Score',
  Orchestral = 'Orchestral',
  Choral = 'Choral',

  // Jazz / Blues
  Jazz = 'Jazz',
  Blues = 'Blues',
  Soul = 'Soul',
  Funk = 'Funk',

  // Pop
  Pop = 'Pop',
  SynthPop = 'SynthPop',
  KPop = 'KPop',

  // Electronic
  EDM = 'EDM',
  House = 'House',
  Techno = 'Techno',
  Trance = 'Trance',
  DrumAndBass = 'DrumAndBass',
  Dubstep = 'Dubstep',
  Ambient = 'Ambient',
  Synthwave = 'Synthwave',
  Industrial = 'Industrial',

  // Hip-Hop / Urban
  HipHop = 'HipHop',
  Rap = 'Rap',
  Trap = 'Trap',
  RnB = 'RnB',

  // Folk / World
  Folk = 'Folk',
  Country = 'Country',
  World = 'World',
  Reggae = 'Reggae',
  Latin = 'Latin',

  // Rock / Metal
  Rock = 'Rock',
  Alternative = 'Alternative',
  Indie = 'Indie',
  Punk = 'Punk',
  Metal = 'Metal',
  HardRock = 'HardRock',
  ProgressiveRock = 'ProgressiveRock',
  ProgressiveMetal = 'ProgressiveMetal',

  // Experimental
  Experimental = 'Experimental',
  AvantGarde = 'AvantGarde',
  Noise = 'Noise',
  SoundArt = 'SoundArt',
}

export enum EntertainmentEnum {
  Unspecified = 'Unspecified',
  Film = 'Film',
  TV = 'TV',
  Comedy = 'Comedy',
  Gaming = 'Gaming',
  Sports = 'Sports',
  Cooking = 'Cooking',
}

export enum ArtistEnum {
  Unspecified = 'Unspecified',
}

export enum ShopEnum {
  Unspecified = 'Unspecified',
  Fashion = 'Fashion',
  Fragrance = 'Fragrance',
  Cosmetics = 'Cosmetics',
  Couture = 'Couture',
  Furniture = 'Furniture',
  LiveEvents = 'Live Events',
  Software = 'Software',
  machine = 'House of Red Dragon',
}

export enum landing {
  Unspecified = 'Unspecified',
}

export enum machine {
  Unspecified = 'Unspecified',
}

export type SubcategoryEnum =
  | UnspecifiedEnum
  | NewsEnum
  | AcademiaEnum
  | ScienceEnum
  | ArtsEnum
  | EntertainmentEnum
  | ShopEnum
  | landing
  | machine;

export type CategoryFilter = {
  category: CategoryEnum;
  subcategory: SubcategoryEnum;
};
