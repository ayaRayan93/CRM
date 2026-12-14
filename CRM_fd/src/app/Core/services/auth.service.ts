import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environments';
import { LoginRequest, LoginResponse, CurrentUser } from '../models/user.model';


const TOKEN_KEY = 'crm_token';
/**
 * فك تشفير JWT يدوياً بدون مكتبات خارجية.
 */
export function jwtDecode<T = any>(token: string): T {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }

    const base64Url = parts[1];
    const base64 = base64Url
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(base64Url.length + ((4 - (base64Url.length % 4)) % 4), '=');

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload) as T;
  } catch (err) {
    console.error('فشل فك تشفير JWT:', err);
    throw err;
  }
}
interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  exp: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<CurrentUser | null>(this.loadUserFromToken());

  login(req: LoginRequest) {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, req)
      .pipe(
        tap(res => {
          localStorage.setItem(TOKEN_KEY, res.token);
          this.currentUser.set(this.decodeToken(res.token));
        })
      );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = jwtDecode<JwtPayload>(token);
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  hasRole(role: string): boolean {
    return this.currentUser()?.role === role;
  }

  private loadUserFromToken(): CurrentUser | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      return this.decodeToken(token);
    } catch {
      return null;
    }
  }

  private decodeToken(token: string): CurrentUser {
    const p = jwtDecode<JwtPayload>(token);
    return {
      userID: Number(p.sub),
      email: p.email,
      fullName: p.name,
      role: p.role
    };
  }
}
