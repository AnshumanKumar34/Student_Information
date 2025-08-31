import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User } from '../models/user';
import { SessionLogService } from './session-log';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(private http: HttpClient, private sessionLogService: SessionLogService) {
    const savedUser = localStorage.getItem('currentUser');
    const parsed: User | null = savedUser ? JSON.parse(savedUser) : null;
    this.currentUserSubject = new BehaviorSubject<User | null>(
      parsed && parsed.token ? parsed : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  /** ---- helpers ---- */
  private setAuthSession(payload: {
    email?: string;
    role?: string;
    token?: string;
    id?: number | string;
  }) {
    const cleanRole = (payload.role || '').replace('ROLE_', '').toUpperCase();

    const user: User = {
      email: payload.email || '',
      role: cleanRole,
      token: payload.token || ''
    };

    // Persist
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('userRole', cleanRole);
    localStorage.setItem('userEmail', user.email);

    if (payload.id !== undefined && payload.id !== null) {
      localStorage.setItem('userId', String(payload.id));
    }

    this.storeToken(user.token); // handles invalid/empty token internally
    this.currentUserSubject.next(user);

    // Optional: log login if id present
    const userId = payload.id ? Number(payload.id) : Number(localStorage.getItem('userId'));
    if (userId) {
      this.sessionLogService.logLogin(userId, cleanRole).subscribe({
        next: () => console.log('Login logged'),
        error: (err: any) => console.error('Failed to log login', err)
      });
    }
  }

  /** ---- auth flows ---- */
  login(email: string, password: string): Observable<User> {
    return this.http.post<any>(`${this.apiUrl}/login`, { email, password }).pipe(
      map(response => {
        if (!response || !response.token || response.token === 'null') {
          throw new Error('Invalid login response: missing or null token');
        }
        this.setAuthSession({
          email: response.email ?? email,
          role: response.role,
          token: response.token,
          id: response.id
        });
        return this.currentUserSubject.value as User;
      }),
      catchError(err => {
        const errorMsg = err?.error?.message || err?.message || 'Login failed';
        return throwError(() => new Error(errorMsg));
      })
    );
  }

  registerStudent(studentData: any, studentKey: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register/student`, { ...studentData, studentKey }).pipe(
      catchError(err => throwError(() => new Error(err?.error?.message || err?.message || 'Student registration failed')))
    );
  }

  registerAdmin(adminData: any, adminKey: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register/admin`, { ...adminData, adminKey }).pipe(
      catchError(err => throwError(() => new Error(err?.error?.message || err?.message || 'Admin registration failed')))
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email }).pipe(
      catchError(err => throwError(() => new Error(err?.error?.message || err?.message || 'Failed to send OTP')))
    );
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { email, otp }).pipe(
      map((response: any) => {
        // EXPECT: { success: true, role: 'ADMIN', token: 'jwt...', id: 123, email?: '...' }
        if (response?.success) {
          this.setAuthSession({
            email: response.email ?? email,
            role: response.role,
            token: response.token,
            id: response.id
          });
        }
        return response;
      }),
      catchError(err => throwError(() => new Error(err?.error?.message || err?.message || 'OTP verification failed')))
    );
  }

  resetPassword(email: string, otp: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { email, otp, newPassword }).pipe(
      // If your backend ALSO returns a fresh token here, uncomment the map to set session.
      // map((response: any) => {
      //   if (response?.token) {
      //     this.setAuthSession({
      //       email: response.email ?? email,
      //       role: response.role,
      //       token: response.token,
      //       id: response.id
      //     });
      //   }
      //   return response;
      // }),
      catchError(err => throwError(() => new Error(err?.error?.message || err?.message || 'Password reset failed')))
    );
  }

  logout(): void {
    const userId = localStorage.getItem('userId');
    if (userId) {
      this.sessionLogService.logLogout(Number(userId)).subscribe({
        next: () => console.log('Logout logged'),
        error: (err) => console.error('Failed to log logout', err)
      });
    }
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userId');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    this.currentUserSubject.next(null);
  }

  /** Use ONLY if backend already gave you a token/id after OTP via a different path */
  completeOtpLogin(email: string, role: string, token: string, id?: number) {
    this.setAuthSession({ email, role, token, id });
  }

  storeToken(token: string) {
    // If your backend uses non-JWT opaque tokens, remove the '.' check.
    if (token && token.includes('.')) {
      localStorage.setItem('authToken', token);
    } else if (token) {
      // accept opaque token
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }

  getToken(): string | null {
    const token = localStorage.getItem('authToken');
    if (!token || token.trim() === '') return null;
    return token;
  }

  getHeaders() {
    const token = this.getToken();
    return token
      ? { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) }
      : {};
  }

  storeRole(role: string) {
    localStorage.setItem('userRole', role);
  }

  storeRoleAndUserData(role: string, email: string, token: string) {
    // Kept for backwards compatibility with your component; setAuthSession is preferred
    this.setAuthSession({ role, email, token, id: Number(localStorage.getItem('userId')) || undefined });
  }

  getStoredRole(): string | null {
    return localStorage.getItem('userRole');
  }

  clearStoredRole() {
    localStorage.removeItem('userRole');
  }

  getCurrentUser(): User | null {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  }

  getCurrentRole(): string | null {
    return this.currentUserSubject.value?.role || null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();  // require a real token
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'ADMIN';
  }

  isStudent(): boolean {
    return this.currentUserSubject.value?.role === 'STUDENT';
  }
}
