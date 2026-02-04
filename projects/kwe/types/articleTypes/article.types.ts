import {
  CatagoryEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  EntertainmentEnum,
  RedDragonSociety,
  HouseOfRedDragon,
} from '../enumTypes/enum.types';

export interface Article {
  ArticleID: string;
  ArticleUserID: string;
  ArticleTitle: string;
  ArticleBody: string;
  ArticleDate: string;
  ArticleCategory: CatagoryEnum;
  ArticleSubcategory?:
    | NewsEnum
    | AcademiaEnum
    | ScienceEnum
    | ArtsEnum
    | EntertainmentEnum
    | RedDragonSociety
    | HouseOfRedDragon;
  ArticleHashtags: string[];
  ArticleVisibility: boolean;
}

export interface ArticleExtended extends Article {
  ArticleUserName: string;
  ArticleJournalDesc: string;
  ArticleJournalBanner: string;
}

export interface ArticleResponse {
  Articles: ArticleExtended[];
}
