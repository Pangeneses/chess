import { RoleEnum } from '../enumTypes/enum.types';

export interface User {
  ID: string;
  Avatar: string;
  UserBio: string;
  UserName: string;
  FirstName: string;
  LastName: string;
  AddressOne: string;
  AddressTwo: string;
  City: string;
  Region: string;
  Post: string;
  Country: string;
  EMail: string;
  Cellphone: string;
  CellphoneRegion?: string;
  DateOfBirth: string;
  Password?: string;
  ReEnter?: string;
  Role: RoleEnum;
  CreatedDate?: string;
  UpdatedDate?: string;
  token?: string;  
}