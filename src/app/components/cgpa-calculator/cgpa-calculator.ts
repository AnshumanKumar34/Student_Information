import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cgpa-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cgpa-calculator.html',
  styleUrls: ['./cgpa-calculator.css']
})
export class CgpaCalculatorComponent {
  subjects = [{ name: '', credits: 0, gradePoint: 0 }];
  semesters = [{ sgpa: 0, credits: 0 }];
  sgpaResult: number | null = null;
  cgpaResult: number | null = null;

  // Add Subject
  addSubject() {
    this.subjects.push({ name: '', credits: 0, gradePoint: 0 });
  }

  // Calculate SGPA
  calculateSGPA() {
    let totalCredits = 0;
    let weightedSum = 0;

    this.subjects.forEach(sub => {
      totalCredits += sub.credits;
      weightedSum += sub.credits * sub.gradePoint;
    });

    this.sgpaResult = totalCredits > 0 ? weightedSum / totalCredits : null;
  }

  // Clear SGPA
  clearSGPA() {
    this.subjects = [{ name: '', credits: 0, gradePoint: 0 }];
    this.sgpaResult = null;
  }

  // Add Semester
  addSemester() {
    this.semesters.push({ sgpa: 0, credits: 0 });
  }

  // Calculate CGPA
  calculateCGPA() {
    let totalCredits = 0;
    let weightedSum = 0;

    this.semesters.forEach(sem => {
      totalCredits += sem.credits;
      weightedSum += sem.sgpa * sem.credits;
    });

    this.cgpaResult = totalCredits > 0 ? weightedSum / totalCredits : null;
  }

  // Clear CGPA
  clearCGPA() {
    this.semesters = [{ sgpa: 0, credits: 0 }];
    this.cgpaResult = null;
  }
}
