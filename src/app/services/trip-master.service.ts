import { Injectable } from '@angular/core';
import { TripMaster,TripMasterCreateModel,TripMasterUpdateModel } from '../../models/TripMaster';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable,throwError,catchError } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class TripMasterService {
  private apiUrl = 'http://localhost:5186/api/TripMaster';
  token = localStorage.getItem('Token'); 
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`
    })
  };
  constructor(private http:HttpClient) { }

  getAllTripMasters(): Observable<TripMaster[]> {
    return this.http.get<TripMaster[]>(`${this.apiUrl}/GetAllTripMasters`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  getTripMasterById(id: number): Observable<TripMaster> {
    return this.http.get<TripMaster>(`${this.apiUrl}/GetTripMasterId${id}`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  createTripMaster(tripMaster: TripMasterCreateModel): Observable<TripMaster> {
    return this.http.post<TripMaster>(`${this.apiUrl}/AddTripMaster`, tripMaster, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  updateTripMaster(id: number, tripMaster: TripMasterUpdateModel): Observable<TripMaster> {
    return this.http.put<TripMaster>(`${this.apiUrl}/UpdateTripMaster/${id}`, tripMaster, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteTripMaster(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/DeleteTripMaster/${id}`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteMultipleTripMasters(ids: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/DeleteMultipleTripMasters`, ids, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    console.error('TripMaster service error:', error);
    return throwError(() => error);
  }
}
