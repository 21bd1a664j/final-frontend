import { Injectable } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable,catchError,throwError} from 'rxjs';
import { Trip,TripCreateModel,TripUpdateModel } from '../../models/Trip';
@Injectable({
  providedIn: 'root'
})
export class TripService {
  private apiUrl = 'http://localhost:5186/api/Trip';
  token = localStorage.getItem('Token'); 
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`
    })
  };
  constructor(private http:HttpClient) { }

  getAllTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${this.apiUrl}/GetAllTrips`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  getTripById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.apiUrl}/GetTripById/${id}`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  createTrip(trip: TripCreateModel): Observable<Trip> {
    return this.http.post<Trip>(`${this.apiUrl}/AddTrip`, trip, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  updateTrip(id: number, trip: TripUpdateModel): Observable<Trip> {
    return this.http.put<Trip>(`${this.apiUrl}/UpdateTrip/${id}`, trip, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteTrip(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/DeleteTrip/${id}`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteMultipleTrips(ids: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/DeleteMultipleTrips`, ids, this.httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    console.error('Trip service error:', error);
    return throwError(() => error);
  }

}
