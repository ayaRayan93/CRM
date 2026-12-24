import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { Opportunity, OpportunityCreate, OpportunityStage } from '../models/opportunity.model';

@Injectable({ providedIn: 'root' })
export class OpportunityService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/opportunities`;

  getAll(userId?: number): Observable<Opportunity[]> {
    let params = new HttpParams();
    if (userId) params = params.set('userId', userId);
    return this.http.get<Opportunity[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Opportunity> {
    return this.http.get<Opportunity>(`${this.baseUrl}/${id}`);
  }

  create(data: OpportunityCreate): Observable<void > {
    return this.http.post<void>(this.baseUrl, data);
  }

  update(id: number, data: OpportunityCreate): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, { ...data, opportunityID: id });
  }

  updateStage(id: number, stage: OpportunityStage): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/stage`, { stage });
  }

  close(id: number, isWon: boolean): Observable<any> {
    return this.http.post(`${this.baseUrl}/${id}/close?isWon=${isWon}`, {});
  }
}
