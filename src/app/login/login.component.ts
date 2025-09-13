import { Component } from '@angular/core';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from "@angular/common";
import { FormsModule } from '@angular/forms';

import { Login } from '../../models/Login';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  model: Login = {
    UserName: '',
    Password: ''
  };

  loading = false;
  error = '';
  returnUrl = '';
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Get returnUrl from route parameters or default to '/'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  // Toggle password visibility
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.loading = true;
    this.error = '';

    this.authService.login(this.model).subscribe({
      next: (response) => {
        // Successful login, navigate to the return URL or default route
        this.router.navigate([this.returnUrl]);
      },
      error: (error) => {
        this.error = error.error?.message || 'Login failed';
      }
    });
    this.loading = false;
  }
}





// import { Component } from '@angular/core';
// import { Router, ActivatedRoute,RouterModule } from '@angular/router';
// import {CommonModule} from "@angular/common";
// import { FormsModule } from '@angular/forms';

// import { Login } from '../../models/Login';
// import { AuthService } from '../services/auth.service';
// @Component({
//   selector: 'app-login',
//   standalone: true,
//   imports: [CommonModule,FormsModule,RouterModule],
//   templateUrl: './login.component.html',
//   styleUrl: './login.component.css'
// })
// export class LoginComponent {
//   model: Login = {
//     UserName: '',
//     Password: ''
//   };

//   loading = false;
//   error = '';
//   returnUrl = '';
//   showPassword=false;


//   constructor(
//     private authService: AuthService,
//     private router: Router,
//     private route: ActivatedRoute
//   ) { }

//   onSubmit() {
//     this.loading = true;
//     this.error = '';

//     this.authService.login(this.model).subscribe({
//       next: (response) => {
//         const role = localStorage.getItem('userRole');
//         console.log('User role from localStorage:', role);
        
//       },
//       error: (error) => {
//         this.error = error.error?.message || 'Login failed';
//         this.loading = false;
//       }
//     });
//   }
// }

// /* 
// this.authService.login(this.userLogin).subscribe((data)=>{
//       const role = localStorage.getItem('userRole');
//       console.log('User role from localStorage:', role);
//       this.role = role?.toLowerCase();
//       // console.log(localStorage.getItem('userRole'));
//       // this.role=localStorage.getItem('userRole')?.toLowerCase();
//     })
// */


