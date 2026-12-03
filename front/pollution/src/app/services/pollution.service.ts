import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pollution } from '../models/pollution.model';
import { getApiUrl } from '../config/api';

@Injectable({
  providedIn: 'root'
})
export class PollutionService {
  private readonly http = inject(HttpClient);

  getApiUrl(): string {
    return getApiUrl();
  }

  /**
   * Effectue un GET pour récupérer la liste des pollutions.
   * Retourne un Observable de tableau de pollution.
   */
  getPollutions(): Observable<Pollution[]> {
    const url = `${this.getApiUrl()}/pollutions`;
    console.log(`[PollutionService] GET ${url}`);
    return this.http.get<Pollution[]>(url);
  }
}
