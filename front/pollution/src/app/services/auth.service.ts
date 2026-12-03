import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { getApiUrl } from '../config/api';
import { RegisterPayload, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenSignal = signal<string | null>(null);
  private readonly userSignal = signal<User | null>(null);

  readonly token = this.tokenSignal.asReadonly();
  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenSignal() !== null);

  login(login: string, password: string): Observable<User> {
    const url = `${getApiUrl()}/utilisateur/login`;
    return this.http
      .post<User>(url, { login, password }, { observe: 'response' })
      .pipe(
        tap((res) => this.storeAuthFromResponse(res)),
        map((res) => res.body as User)
      );
  }

  register(payload: RegisterPayload): Observable<User> {
    const url = `${getApiUrl()}/utilisateur/register`;
    return this.http
      .post<User>(url, payload, { observe: 'response' })
      .pipe(
        tap((res) => this.storeAuthFromResponse(res)),
        map((res) => res.body as User)
      );
  }

  logout(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    void this.router.navigate(['/login']);
  }

  private storeAuthFromResponse(res: HttpResponse<User>): void {
    const authHeader = res.headers.get('Authorization');
    if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
      const jwt = authHeader.slice(7).trim();
      if (jwt) {
        this.tokenSignal.set(jwt);
      }
    }
    if (res.body) {
      this.userSignal.set(res.body);
    }
  }
}
