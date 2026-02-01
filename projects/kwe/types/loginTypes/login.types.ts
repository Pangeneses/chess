import { User } from "../userTypes/user.types";

export interface Login {
  LoginUserID: string;
  LoginUserName: string;
}

export interface LoginResponse {
  success: boolean;
  user: User;
  message?: string;
}