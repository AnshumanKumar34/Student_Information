import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Course, Department } from '../../models/student';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrls: ['./register.css']
})
export class Register {
  registerForm: FormGroup;
  userType: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  courses = Object.values(Course);
  departments = Object.values(Department);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2),
                  Validators.pattern(/^([A-Z][a-z]+)(\s[A-Z][a-z]+)*$/)]],
      email: ['', [Validators.required,
                   Validators.pattern(/^[a-zA-Z0-9]+@gmail\.com$/)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rollNumber: [''],
      course: [''],
      department: [''],
      adminKey: [''], 
      studentKey: [''] // ✅ added
    });
  }

  selectUserType(type: string): void {
    this.userType = type;
    this.updateFormValidators();
  }

  private updateFormValidators(): void {
    const rollNumberControl = this.registerForm.get('rollNumber');
    const courseControl = this.registerForm.get('course');
    const departmentControl = this.registerForm.get('department');
    const adminKeyControl = this.registerForm.get('adminKey');
    const studentKeyControl = this.registerForm.get('studentKey');

    if (this.userType === 'student') {
      rollNumberControl?.setValidators([Validators.required]);
      courseControl?.setValidators([Validators.required]);
      departmentControl?.setValidators([Validators.required]);
      studentKeyControl?.setValidators([Validators.required]); // ✅ required
      adminKeyControl?.clearValidators();
    } else if (this.userType === 'admin') {
      rollNumberControl?.clearValidators();
      courseControl?.clearValidators();
      departmentControl?.clearValidators();
      studentKeyControl?.clearValidators();
      adminKeyControl?.setValidators([Validators.required]);
    }

    rollNumberControl?.updateValueAndValidity();
    courseControl?.updateValueAndValidity();
    departmentControl?.updateValueAndValidity();
    adminKeyControl?.updateValueAndValidity();
    studentKeyControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (!this.registerForm.valid || !this.userType) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = this.registerForm.value;

    const handleSuccess = (msg: string) => {
      this.isLoading = false;
      this.successMessage = msg;
      setTimeout(() => this.router.navigate(['/']), 2000);
    };

    const handleError = (error: any) => {
      this.isLoading = false;
      this.errorMessage = error.error?.message || error.message || 'Registration failed. Please try again.';
    };

    if (this.userType === 'student') {
      const { adminKey, ...studentData } = formData;
      this.authService.registerStudent(studentData, formData.studentKey).subscribe({
        next: () => handleSuccess('Student registered successfully! Redirecting to home...'),
        error: handleError
      });
    } else if (this.userType === 'admin') {
      const { studentKey, ...adminData } = formData;
      this.authService.registerAdmin(adminData, formData.adminKey).subscribe({
        next: () => handleSuccess('Admin registered successfully! Redirecting to home...'),
        error: handleError
      });
    }
  }

  goBack(): void {
    this.userType = '';
    this.registerForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }
}
