import { CatagoryEnum } from '../enumTypes/enum.types';

export interface Article {
  ArticleID: string;
  ArticleUserID: string;
  ArticleTitle: string;
  ArticleBody: string;
  ArticleDate: string;
  ArticleCategory: CatagoryEnum;
  ArticleHashtags: string[];
}

export interface ArticleExtended extends Article {
  ArticleUserName: string;
  ArticleJournalDesc: string;
  ArticleJournalBanner: string;
}

export interface ArticleResponse {
  Articles: ArticleExtended[];
}
