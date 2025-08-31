import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
  // Check if the user is logged in via AuthService
  const currentUser = this.authService.getCurrentUser();
  
  // Check role from localStorage in case the user is not logged in but OTP is verified
  const storedRole = this.authService.getStoredRole();

  // If there's no current user and no role in localStorage, redirect to login page
  if (!currentUser && !storedRole) {
    if (state.url === '/login' || state.url === '/register') {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }

  // If the user is logged in, prevent access to login or register page
  if (currentUser) {
    if (state.url === '/login' || state.url === '/register') {
      // Redirect logged-in users to their respective dashboard
      if (currentUser.role === 'ADMIN') {
        this.router.navigate(['/admin-dashboard']);
      } else if (currentUser.role === 'STUDENT') {
        this.router.navigate(['/student-dashboard']);
      }
      return false;
    }
  }

  // If no currentUser, check role from storedRole (e.g., after OTP verification)
  const requiredRole = route.data['role'];
  const roleToCheck = currentUser ? currentUser.role : storedRole;

  if (requiredRole) {
    if (roleToCheck === requiredRole) {
      return true; // Allow access if roles match
    }

    // If roles don't match, log an error and redirect to Unauthorized page
    console.warn(`❌ Access denied. Required: ${requiredRole}, but user is ${roleToCheck}`);
    this.router.navigate(['/unauthorized']);
    return false;
  }

  return true; // No role required, allow access
}
}
