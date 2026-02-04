import { CatagoryEnum } from '../enumTypes/enum.types';

export interface Filter {
  FilterCategory?: CatagoryEnum;
  FilterHashtag?: string[];
  FilterUserID?: string;
  FilterFrom?: string;
  FilterTo?: string;
}
