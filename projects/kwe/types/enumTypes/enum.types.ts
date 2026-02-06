export enum RoleEnum {
  Unauthorized = 'Unauthorized',
  BannedUser = 'Banned User',
  SuspendedUser = 'Suspended User',
  NewUser = 'New User',
  ActiveUser = 'Active User',
  InactiveUser = 'Inactive User',
  Creator = 'Creator',
  Admin = 'Admin',
  Baphomet = 'Baphomet',
}

export enum CatagoryEnum {
  Unspecified = 'Unspecified',
  News = 'News',
  Academia = 'Academia',
  Science = 'Science',
  Arts = 'Arts',
  Entertainment = 'Entertainment',
  RedDragonSociety = 'Red Dragon Society',
  HouseOfRedDragon = 'House of Red Dragon',
}

export enum UnspecifiedEnum {
  Unspecified = 'Unspecified'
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

export enum EntertainmentEnum {
  Unspecified = 'Unspecified',
  Film = 'Film',
  TV = 'TV',
  Comedy = 'Comedy',
  Gaming = 'Gaming',
  Sports = 'Sports',
  Cooking = 'Cooking',
}

export enum RedDragonSociety {
  Unspecified = 'Unspecified',
}

export enum HouseOfRedDragon {
  Unspecified = 'Unspecified',
}

export type SubcategoryEnum = 
  | UnspecifiedEnum
  | NewsEnum 
  | AcademiaEnum 
  | ScienceEnum 
  | ArtsEnum 
  | EntertainmentEnum 
  | RedDragonSociety 
  | HouseOfRedDragon;

export type CategoryFilter = {
  category: CatagoryEnum;
  subcategory: SubcategoryEnum;
};