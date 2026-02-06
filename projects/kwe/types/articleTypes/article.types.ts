import { CategoryFilter } from '../../types/enumTypes/enum.types';

export interface Article {
  ArticleUserID: string;
  ArticleTitle: string;
  ArticleBody: string;
  ArticleDate: string;
  ArticleCategory: CategoryFilter;
  ArticleHashtags: string[];
  ArticleVisibility: boolean;
}

export interface ArticleExtended extends Article {
  ArticleID: string;
  ArticleUsername: string;
  ArticleJournalBanner: string;
  ArticleJournalDesc: string;
}

export interface ArticlesResponse {
  Articles: ArticleExtended[];
}
