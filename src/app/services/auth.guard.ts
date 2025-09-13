import { CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
    const authService=inject(AuthService);
    const toastService=inject(ToastService);
    const router=inject(Router); 

    if (authService.isLoggedIn()) {
      return true;
    }
    toastService.show('Please login to access this page', 'warning');
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

