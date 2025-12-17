import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { LoginRequest, LoginResponse, RefreshTokenResponse, AuthState } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEYS = {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refresh_token',
    EXPIRES_AT: 'expires_at'
  };

  private authState = signal<AuthState>({
    accessToken: null,
    refreshToken: null,
    expiresAt: null,
    isAuthenticated: false
  });

  private refreshTokenInProgress = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);
  private tokenExpiryTimer: any;

  isAuthenticated = computed(() => this.authState().isAuthenticated);
  accessToken = computed(() => this.authState().accessToken);

  constructor(private router: Router) {
    this.loadStoredAuth();
    this.startTokenExpiryCheck();
  }

  private loadStoredAuth(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      const accessToken = localStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);
      const expiresAt = localStorage.getItem(this.STORAGE_KEYS.EXPIRES_AT);

      if (accessToken && refreshToken && expiresAt) {
        const expiresAtNum = parseInt(expiresAt, 10);
        const now = Date.now();

        if (expiresAtNum > now) {
          this.authState.set({
            accessToken,
            refreshToken,
            expiresAt: expiresAtNum,
            isAuthenticated: true
          });
          this.scheduleTokenRefresh(expiresAtNum - now);
        } else if (refreshToken) {
          this.refreshToken().subscribe({
            error: () => this.logout()
          });
        }
      }
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    if (credentials.username === 'admin' && credentials.password === 'password') {
      const response: LoginResponse = {
        accessToken: 'access-token-123',
        refreshToken: 'refresh-token-abc',
        expiresIn: 120
      };

      return of(response).pipe(
        delay(800),
        tap((res) => this.handleLoginSuccess(res))
      );
    }

    return throwError(() => new Error('Invalid username or password')).pipe(delay(800));
  }

  private handleLoginSuccess(response: LoginResponse): void {
    const expiresAt = Date.now() + response.expiresIn * 1000;

    this.authState.set({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      expiresAt,
      isAuthenticated: true
    });

    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEYS.ACCESS_TOKEN, response.accessToken);
      localStorage.setItem(this.STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken);
      localStorage.setItem(this.STORAGE_KEYS.EXPIRES_AT, expiresAt.toString());
    }

    this.scheduleTokenRefresh(response.expiresIn * 1000);
  }

  refreshToken(): Observable<RefreshTokenResponse> {
    if (this.refreshTokenInProgress) {
      return new Observable(observer => {
        this.refreshTokenSubject.subscribe(token => {
          if (token) {
            observer.next({ accessToken: token, expiresIn: 120 });
            observer.complete();
          }
        });
      });
    }

    this.refreshTokenInProgress = true;
    this.refreshTokenSubject.next(null);

    const currentRefreshToken = this.authState().refreshToken;
    
    if (!currentRefreshToken) {
      this.refreshTokenInProgress = false;
      return throwError(() => new Error('No refresh token available'));
    }

    const response: RefreshTokenResponse = {
      accessToken: `new-access-token-${Date.now()}`,
      expiresIn: 120
    };

    return of(response).pipe(
      delay(500),
      tap((res) => {
        this.handleRefreshSuccess(res);
        this.refreshTokenInProgress = false;
        this.refreshTokenSubject.next(res.accessToken);
      })
    );
  }

  private handleRefreshSuccess(response: RefreshTokenResponse): void {
    const currentState = this.authState();
    const expiresAt = Date.now() + response.expiresIn * 1000;

    this.authState.set({
      ...currentState,
      accessToken: response.accessToken,
      expiresAt,
      isAuthenticated: true
    });

    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEYS.ACCESS_TOKEN, response.accessToken);
      localStorage.setItem(this.STORAGE_KEYS.EXPIRES_AT, expiresAt.toString());
    }

    this.scheduleTokenRefresh(response.expiresIn * 1000);
    console.log('Token refreshed successfully. New token expires in 120 seconds.');
  }

  private scheduleTokenRefresh(expiresIn: number): void {
    if (this.tokenExpiryTimer) {
      clearTimeout(this.tokenExpiryTimer);
    }

    const refreshTime = expiresIn - 10000;
    
    if (refreshTime > 0) {
      this.tokenExpiryTimer = setTimeout(() => {
        console.log('Token about to expire, refreshing...');
        this.refreshToken().subscribe({
          error: () => {
            console.error('Token refresh failed');
            this.logout();
          }
        });
      }, refreshTime);
    }
  }

  private startTokenExpiryCheck(): void {
    if (typeof window !== 'undefined') {
      setInterval(() => {
        const expiresAt = this.authState().expiresAt;
        if (expiresAt && this.authState().isAuthenticated) {
          const timeLeft = expiresAt - Date.now();
          if (timeLeft <= 0) {
            console.log('Token expired, attempting refresh...');
            this.refreshToken().subscribe({
              error: () => this.logout()
            });
          }
        }
      }, 5000);
    }
  }

  logout(): void {
    if (this.tokenExpiryTimer) {
      clearTimeout(this.tokenExpiryTimer);
    }

    this.authState.set({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      isAuthenticated: false
    });

    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(this.STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(this.STORAGE_KEYS.EXPIRES_AT);
    }

    this.router.navigate(['/login']);
  }

  isTokenExpired(): boolean {
    const expiresAt = this.authState().expiresAt;
    if (!expiresAt) return true;
    return Date.now() >= expiresAt;
  }

  getTokenExpiryTime(): number | null {
    const expiresAt = this.authState().expiresAt;
    if (!expiresAt) return null;
    return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  }
}
