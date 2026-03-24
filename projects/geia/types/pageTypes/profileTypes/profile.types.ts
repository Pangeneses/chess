import { RoleEnum } from '../../enumTypes/enum.types';

export interface Profile {
  ProfileMMM: string;
  FirstName: string;
  LastName: string;
  AddressOne: string;
  AddressTwo: string;
  City: string;
  Region: string;
  Post: string;
  Country: string;
  EMail: string;
  Phone: string;
  Cellphone: string;
  CellphoneRegion?: string;
  DateOfBirth: string;
  Comments: string;
}

export interface ProfileExtended extends Profile {
  ID: string;
  CreatedDate: string;
  UpdatedDate: string;
}
