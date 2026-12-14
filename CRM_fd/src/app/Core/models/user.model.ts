export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userID: number;
  fullName: string;
  roleName: string;
  expiresAt: string;
}

export interface CurrentUser {
  userID: number;
  fullName: string;
  email: string;
  role: string;
}
