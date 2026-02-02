import { EnumCategory } from '../enumTypes/enum.types';

export interface Filter {
  FilterCategory?: EnumCategory;
  FilterHashtag?: string[];
  FilterUserID?: string;
  FilterFrom?: string;
  FilterTo?: string;
}
