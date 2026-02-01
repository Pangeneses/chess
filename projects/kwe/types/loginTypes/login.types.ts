import { User } from "../uTypes/user.types";

export interface Login {
  LoginUserID: string;
  LoginUserName: string;
}

export interface LoginResponse {
  success: boolean;
  user: User;
  message?: string;
}