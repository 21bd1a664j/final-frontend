import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, retry, tap } from 'rxjs/operators';

import { User } from '../../models/Register';
import { ToastService } from './toast.service';
import { Login } from '../../models/Login';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:5186/api/Account';
  private currentUserSubject: BehaviorSubject<User | null> = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();
  constructor(private http: HttpClient, private router: Router,public toastService:ToastService) {
    // Check if there's a logged-in user on service instantiation (i.e., on page refresh)
    const userRole = localStorage.getItem('userRole');
    const email = localStorage.getItem('userEmail');
    const userName=localStorage.getItem('userName');
    if (userRole && email && userName) {
      this.currentUserSubject.next({
        UserName: userName,
        Email: email,
        Password: '',
        role: userRole,
        request:false,
      });
    }
  }

  // Register a new user
  register(newUser: User): Observable<any> {
    this.loadingSubject.next(true);
    const role = newUser.role || 'User';
    const url = `${this.baseUrl}/register?role=${encodeURIComponent(role)}`;
    const payload = {
      UserName: newUser.UserName,
      Email: newUser.Email,
      Password: newUser.Password
    };

    return this.http.post(url, payload).pipe(
      tap(response => {
        this.loadingSubject.next(false);
        if (response) {
          this.toastService.show('Registration successful! Please login.', 'success');
          this.router.navigate(['/login']);
        }
      }),
      retry(1),
      catchError(this.errorHandler)
    );
  }

  // Login the user and handle token storage
  login(user: Login): Observable<any> {
    this.loadingSubject.next(true);
    const url = `${this.baseUrl}/login`;

    return this.http.post(url, user).pipe(
      tap((response: any) => {
        this.loadingSubject.next(false);
        this.toastService.show('Login successful!', 'success');
        const token = response.token;
        localStorage.setItem('Token', token);

        const tokenParts = token.split('.');
        const payload = JSON.parse(atob(tokenParts[1]));
        const userRole = payload.role;
        const userEmail = payload.email;
        const userName= payload.name;

        // Save user details in localStorage and BehaviorSubject
        localStorage.setItem('userRole', userRole);
        localStorage.setItem('userEmail', userEmail);
        localStorage.setItem('userName',userName);
        
        
        this.currentUserSubject.next({
          UserName: userName,
          Email: userEmail,
          Password: '', // we don’t need to store the password
          role: userRole,
        });

        this.router.navigate(['']);
      }),
      catchError(this.errorHandler)
    );
  }

  // Check if the user is logged in
  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  // Check if the current user is an Admin
  isAdmin(): boolean {
    const currentUser = this.currentUserSubject.value;
    return currentUser?.role === 'Admin';
  }

  // Check if the current user is an Organizer (User role)
  isOrganizer(): boolean {
    const currentUser = this.currentUserSubject.value;
    return currentUser?.role === 'User';
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Log out the user and clear session data
  logout(): void {
    localStorage.clear();
    this.toastService.show('Logged out successfully!', 'success');
    this.currentUserSubject.next(null);
    this.router.navigate(['/home']);
  }

  // Handle errors in HTTP requests
  private errorHandler(error: any): Observable<never> {
    this.loadingSubject.next(false);
    let errorMsg = '';
    if (error.error instanceof ErrorEvent) {
      errorMsg = error.error.message;
    } else {
      errorMsg = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(errorMsg);
    return throwError(() => errorMsg);
  }
}





// import { Injectable } from '@angular/core';
// import { Observable,BehaviorSubject,throwError,retry,catchError,tap } from 'rxjs';
// import { HttpClient } from '@angular/common/http';
// import { Router } from '@angular/router';


// import { User } from '../../models/Register';
// import { Login } from '../../models/Login';

// @Injectable({
//   providedIn: 'root'
// })
// export class AuthService {
//   public bSubject:BehaviorSubject<string>=new BehaviorSubject<string>('None');
//   baseUrl='http://localhost:5186/api/Account';
//   email:string|null=null;
//   constructor(private http:HttpClient,private router:Router) {}
//   errorMsg='';
//   register(newUser:User):Observable<any>{
//     const role = newUser.role || 'User'; // fallback if role not set
//   const url = `${this.baseUrl}/register?role=${encodeURIComponent(role)}`;
//   const userPayload = {
//     UserName: newUser.UserName,
//     Email: newUser.Email,
//     Password: newUser.Password
//   };
//   console.log(url);
//   //http://localhost:5267/api/Auth/register?role=User
//   return this.http.post(url,userPayload)
//     .pipe(retry(1),catchError(this.errorHandl))
//   }
//   login(user:Login):Observable<any>{
//     const url=`${this.baseUrl}/login`;
//     return this.http.post(url,user)
//     .pipe(tap((response: any)=>{
//       console.log("Message: "+response.message);
//       console.log(response);
//       console.log(response.user.userName);
//       console.log(response.token)
//       localStorage.setItem('Token',response.token);
//       const tokenPart=response.token.split('.');
//       let payload=JSON.parse(atob(tokenPart[1]));
//       console.log(payload)
//       this.email=payload.name;
//       console.log('Role: '+payload.role)
//       localStorage.setItem('userRole',payload.role);
//       this.router.navigate(['']);

//       this.bSubject.next(payload.role)
//     }));
//   }
//   isLoggedIn(){
//     if(localStorage.getItem('userRole')==='Admin' || localStorage.getItem('userRole')==='User'){
//       return true;
//     }
//     return false;
//   }
//   isLoggedInFromObservable():string{
//     let role:string='';
//     this.bSubject.subscribe(value=>{role=value});
//     return role;
//   }
//   isAdmin(){
//     return localStorage.getItem('userRole')==='Admin';
//   }
//   isOrganizer(){
//     return localStorage.getItem('userRole')==='User';
//   }
//   logout(){
//     localStorage.clear();
//     this.bSubject.next('None');
//   }

//   errorHandl(error:any){
//     let emsg='';
//     if(error.error instanceof ErrorEvent){
//       emsg=error.error.message;
//     }
//     else{
//       emsg=`Error Code: ${error.status}\nMessage: ${error.message}`;
//     }
//     console.log(emsg);
//     return throwError(()=>{
//       return emsg;
//     });
//   }
// }
