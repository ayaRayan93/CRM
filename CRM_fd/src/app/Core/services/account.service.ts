import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { Account, AccountCreate } from '../models/account.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/accounts`;

  getAll() {
    return this.http.get<Account[]>(this.baseUrl);
  }

  getById(id: number) {
    return this.http.get<Account>(`${this.baseUrl}/${id}`);
  }

  create(data: AccountCreate): Observable<void> {
    return this.http.post<void>(this.baseUrl, data);
  }

  update(id: number, data: AccountCreate): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, { ...data, accountID: id });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
