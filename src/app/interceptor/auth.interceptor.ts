import { HttpInterceptorFn,HttpRequest,HttpHandlerFn,HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (req:HttpRequest<any>, next:HttpHandlerFn):Observable<HttpEvent<any>> => {
  const authSvc=inject(AuthService);
  const tokenService=inject(TokenService);
  const token = localStorage.getItem('Token');
  if (token && tokenService.isTokenExpired(token)) {
    tokenService.logoutIfTokenExpired(); // Log out if expired
  }
  if(authSvc.isLoggedIn()){
    const token=localStorage.getItem("Token");
    req=req.clone({
      setHeaders:{Authorization: `Bearer ${token}`}
    })
  }
  return next(req);
};

