import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Student } from '../models/student';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private apiUrl = 'http://localhost:8080/api/auth'; // ✅ use auth controller only

  constructor(private http: HttpClient) {}

  // 🔹 Get student by email (still comes from StudentController, so keep old path)
  getStudentByEmail(email: string): Observable<Student> {
    return this.http.get<Student>(`http://localhost:8080/api/students/email/${encodeURIComponent(email)}`);
  }

  // 🔹 Register Student (AuthController)
  registerStudent(student: Student): Observable<Student> {
    return this.http.post<Student>(`${this.apiUrl}/register/student`, student);
  }

  //add student by admin

registerStudentByAdmin(student: Student): Observable<Student> {
  return this.http.post<Student>(
    'http://localhost:8080/api/students/register',
    student
  );
}


  // 🔹 Update (still handled in StudentController)
  updateStudent(student: Student): Observable<Student> {
    return this.http.put<Student>(`http://localhost:8080/api/students/update`, student);
  }

  // ✅ Admin updates by ID
updateStudentById(id: number, student: Student): Observable<Student> {
  return this.http.put<Student>(`http://localhost:8080/api/admin/update/${id}`, student);
}

  // 🔹 Other student management APIs (from AdminController)
   getAllStudents(token: string): Observable<Student[]> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<Student[]>('http://localhost:8080/api/admin/all', { headers });
  }

  searchByName(name: string): Observable<Student[]> {
    return this.http.get<Student[]>(`http://localhost:8080/api/admin/search/name?name=${name}`);
  }

  searchByRollNumber(rollNumber: number): Observable<Student> {
    return this.http.get<Student>(`http://localhost:8080/api/admin/search/roll?rollNumber=${rollNumber}`);
  }

  deleteStudent(id: number): Observable<string> {
    return this.http.delete(`http://localhost:8080/api/admin/delete/${id}`, { responseType: 'text' });
  }
}
