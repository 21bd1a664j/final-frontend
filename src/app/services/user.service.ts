import { Injectable } from '@angular/core';
import { Observable,throwError,catchError,pipe } from 'rxjs';
import { UserDTO } from '../../models/Register';
import { HttpClient,HttpHeaders } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:5186/api/Admin';


  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<UserDTO[]> {
    return this.http.get<UserDTO[]>(`${this.apiUrl}/getAllUsers`);
  }

  getUserById(userId: string): Observable<UserDTO> {
    return this.http.get<UserDTO>(`${this.apiUrl}/getUserById/${userId}`);
  }

  createUser(user: UserDTO, role: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/createUser?role=${encodeURIComponent(role)}`, { ...user, role });
  }

  updateUser(userId: string, user: UserDTO): Observable<any> {
    return this.http.put(`${this.apiUrl}/updateUser/${userId}`, user);
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deleteUser/${userId}`);
  }

  requestAdmin(userId: string, user: UserDTO): Observable<any> {
    return this.http.put(`${this.apiUrl}/updateUser/${userId}`, user);
  }
}
