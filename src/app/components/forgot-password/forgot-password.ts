import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.css']
})
export class ForgotPasswordComponent {
  email: string = '';
  otp: string = '';
  newPassword: string = '';
  otpSent: boolean = false;
  otpVerified: boolean = false;
  message: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  // Step 1: Send OTP
  sendOtp() {
    this.authService.forgotPassword(this.email).subscribe({
      next: () => {
        this.otpSent = true;
        this.message = '✅ OTP has been sent to your email!';
      },
      error: (err: any) => this.message = '❌ ' + (err?.error?.message || err?.message || 'Failed to send OTP')
    });
  }

  // Step 2: Verify OTP
   verifyOtp() {
    this.authService.verifyOtp(this.email, this.otp).subscribe({
      next: (response: any) => {
        if (response?.success) {
          // After verifyOtp(), AuthService.setAuthSession has already populated currentUser/token/id.
          this.otpVerified = true;
          this.message = '✅ OTP verified successfully. You can now update your password or skip.';
        } else {
          this.message = '❌ Invalid OTP';
        }
      },
      error: (err: any) => this.message = '❌ ' + (err?.error?.message || err?.message || 'Failed to verify OTP')
    });
  }

  // Step 3: Reset Password (optional)
  resetPassword() {
    this.authService.resetPassword(this.email, this.otp, this.newPassword).subscribe({
      next: (response: any) => {
        // If your reset endpoint returns token+role, setAuthSession is already handled (see AuthService).
        this.message = '✅ Password reset successful! Redirecting to your dashboard...';
        this.navigateToDashboard();
      },
      error: (err: any) => this.message = '❌ ' + (err?.error?.message || err?.message || 'Failed to reset password')
    });
  }

  // Step 4: Skip Password Reset
  skipReset() {
    // By now verifyOtp() should have already established auth session (token + currentUser).
    this.navigateToDashboard();
  }

  navigateToDashboard() {
    const role = this.authService.getStoredRole();
    if (role === 'ADMIN') {
      this.router.navigate(['/admin-dashboard']);
    } else if (role === 'STUDENT') {
      this.router.navigate(['/student-dashboard']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}