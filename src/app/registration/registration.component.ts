import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/Register';
import { RouterModule, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.css'
})
export class RegistrationComponent {

  model: User = {
    UserName: '',
    Email: '',
    Password: '',
    role: 'User',
    request: false,
  };

  loading = false;
  error = '';
  successMessage = '';
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  // Toggle password visibility
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.successMessage = '';

    this.authService.register(this.model).subscribe({
      next: (response) => {
        if (response.status === 1) {
          this.successMessage = 'Registration successful! Please login.';
          this.loading = false;
          // Redirect to login after a successful registration
          this.router.navigate(['login']);
          
        } else {
          this.error = response.message || 'Registration failed';
          this.loading = false;
        }
      },
      error: (error) => {
        this.error = error.error?.message || 'Registration failed';
        this.loading = false;
      }
    });
  }
}




// import { CommonModule } from '@angular/common';
// import { Component } from '@angular/core';
// import { FormsModule } from '@angular/forms';
// import { User } from '../../models/Register';
// import { RouterModule,Router } from '@angular/router';

// import { AuthService } from '../services/auth.service';

// @Component({
//   selector: 'app-registration',
//   standalone: true,
//   imports: [CommonModule,FormsModule,RouterModule],
//   templateUrl: './registration.component.html',
//   styleUrl: './registration.component.css'
// })
// export class RegistrationComponent {

//   model: User = {
//     UserName: '',
//     Email: '',
//     Password: '',
//     role: 'User'
//   };

//   loading = false;
//   error = '';
//   successMessage = '';
//   showPassword=false;

//   constructor(
//     private authService: AuthService,
//     private router: Router
//   ) { }

//   onSubmit() {
//     this.loading = true;
//     this.error = '';
//     this.successMessage = '';

//     this.authService.register(this.model).subscribe({
//       next: (response) => {
//         this.successMessage = 'Registration successful! Please login.';
//         this.loading = false;
//         setTimeout(() => {
//           if (response.status === 1) {
//             this.router.navigate(['login']);
//           } else {
//             this.error=response.message;
//           }
//         }, 2000);
//       },
//       error: (error) => {
//         this.error = error.error?.message || 'Registration failed';
//         this.loading = false;
//       }
//     });
//   }
// }
// /*

//  this.authService.register(this.userModel).subscribe({
//       next: (data: any) => {
//         this.result = data;
//         console.log('Success:', data);
//         if (data.status === 1) {
//           this.router.navigate(['login']);
//         } else {
//           console.error('Unexpected response:', data.message);
//         }
//       },
//       error: (err) => {
//         console.error('Registration failed:', err);
//         alert('Registration failed: ' + err);
//       }
//     });

//  */
