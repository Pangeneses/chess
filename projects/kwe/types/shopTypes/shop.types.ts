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

export interface Shop {
  ShopUserID: string;
  ShopTitle: string;
  ShopPlot: string;
  ShopDate: string;
  ShopAccess: number;
  ShopThumbnail?: string;
  ShopDuration?: number;
  ShopCategory: CatagoryEnum;
  ShopSubcategory?:
    | NewsEnum
    | AcademiaEnum
    | ScienceEnum
    | ArtsEnum
    | EntertainmentEnum
    | RedDragonSociety
    | HouseOfRedDragon;
  ShopHashtags: string[];
  ShopVisibility: boolean;
}

export interface ShopExtended extends Shop {
  ShopID: string;
  ShopUsername: string;
  ShopUserAvatar: string;
  ShopUserBio: string;
}

export interface ShopsResponse {
  Shops: ShopExtended[];
}
