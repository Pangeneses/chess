import { CategoryFilter } from '../../types/enumTypes/enum.types';

export interface Filter {
  FilterCategory?: CategoryFilter;
  FilterHashtag?: string[];
  FilterUserID?: string;
  FilterFrom?: string;
  FilterTo?: string;
}
