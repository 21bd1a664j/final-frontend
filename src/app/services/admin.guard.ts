import { CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService=inject(AuthService);
    const toastService=inject(ToastService);
    const router=inject(Router); 
  if (authService.isAdmin()) {
    return true;
  }
  toastService.show('Contact admin to access that page', 'warning');
  router.navigate(['/home']);
  return false;
  
};
