import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Bus, BusCreateModel, BusUpdateModel } from '../../models/Bus';

@Injectable({
  providedIn: 'root'
})
export class BusService {
  private apiUrl = 'http://localhost:5186/api/Bus';
  token = localStorage.getItem('Token'); // Get token from local storage (if needed)
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}` // Include authorization header if needed
    })
  };

  constructor(private http: HttpClient) {}

  // Get all buses
  getAllBuses(): Observable<Bus[]> {
    return this.http.get<Bus[]>(`${this.apiUrl}/GetAllBuses`, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  searchBuses(query: string,page: number, pageSize: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/SearchBus?query=${query}&pageNumber=${page}&pageSize=${pageSize}`);
  }
  getBuses(page: number, pageSize: number) {
    const url = `${this.apiUrl}/GetBusesPage?pageNumber=${page}&pageSize=${pageSize}`;
    return this.http.get<{ buses: Bus[], totalPages: number, currentPage: number, totalBuses: number }>(url);
  }

  // Get a specific bus by ID
  getBusById(id: number): Observable<Bus> {
    return this.http.get<Bus>(`${this.apiUrl}/GetBusById/${id}`, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  // Create a new bus
  createBus(bus: BusCreateModel): Observable<Bus> {
    return this.http.post<Bus>(`${this.apiUrl}/AddBus`, bus, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  // Update an existing bus
  updateBus(id: number, bus: BusUpdateModel): Observable<Bus> {
    return this.http.put<Bus>(`${this.apiUrl}/UpdateBus/${id}`, bus, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  // Delete a bus
  deleteBus(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/DeleteBus/${id}`, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  deleteMultipleBuses(ids: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/DeleteMultipleBuses`, ids, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }
  private handleError(error: any): Observable<never> {
    console.error('Bus service error:', error);
    return throwError(() => error);
  }
}
