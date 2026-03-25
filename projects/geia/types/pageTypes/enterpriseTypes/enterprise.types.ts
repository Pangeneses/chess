import { RoleEnum } from '../../enumTypes/enum.types';

export interface Enterprise {
  EnterpriseMMM: string;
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

export interface EnterpriseExtended extends Enterprise {
  ID: string;
  CreatedDate: string;
  UpdatedDate: string;
}
