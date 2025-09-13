import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from './toast.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  constructor(private router:Router,private toastService:ToastService,private authService:AuthService) { }

  decodeToken(token: string): any {
    const parts = token.split('.');
    return JSON.parse(atob(parts[1]));
  }

  // Check if the token has expired
  isTokenExpired(token: string): boolean {
    const decodedToken = this.decodeToken(token);
    const expiry = decodedToken.exp;
    if (!expiry) return false;

    // Get the current time in seconds
    const currentTime = Math.floor(new Date().getTime() / 1000);
    return expiry < currentTime;
  }

  // Logout user if the token is expired
  logoutIfTokenExpired(): void {
    const token = localStorage.getItem('Token');
    if (token && this.isTokenExpired(token)) {
      this.authService.logout();
      this.toastService.show('Session Expired!! Please Login again','warning')
      // this.router.navigate(['/login']);
    }
  }
}
