export interface LoginResponse {
  user?: {
   ID: string,
   Avatar: string,
   UserBio: string,
   UserName:  string,
   FirstName:  string,
   LastName:  string,
   AddressOne:  string,
   AddressTwo:  string,
   City:  string,
   Region:  string,
   Post:  string,
   Country:  string,
   EMail:  string,
   Cellphone:  string,
   DateOfBirth:  string,
   Password:  string,
   ReEnter:  string,
   Role:  string,
   CreatedDate:  string,
  };
  token?: string;
}