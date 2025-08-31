import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let token: string | null = null;

    try {
      // Prefer explicit authToken saved by AuthService
      const storedAuthToken = localStorage.getItem('authToken');
      if (storedAuthToken) {
        token = storedAuthToken;
      } else {
        // Fallback: try to read token from currentUser object
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
          const parsed = JSON.parse(currentUser);
          token = parsed?.token || null;
        }
      }
    } catch (e) {
      console.error("❌ Failed to read token from localStorage", e);
    }

    // Attach Authorization only if token looks like a real JWT (xxxxx.yyyyy.zzzzz)
    if (token && token !== 'null' && token.includes('.') && token.split('.').length === 3) {
      // console.log("➡️ Attaching JWT Token:", token);

      const headersConfig: any = { Authorization: `Bearer ${token}` };

      if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
        headersConfig['Content-Type'] = 'application/json';
      }

      request = request.clone({ setHeaders: headersConfig });
      // console.log("➡️ Headers after attaching token:", request.headers.keys());
    } else {
      // No valid JWT — do not attach Authorization header
      // console.warn("⚠️ No valid JWT token found in local storage — skipping Authorization header.");
    }

    return next.handle(request);
  }
}
