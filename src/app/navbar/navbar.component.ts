import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { User } from '../../models/Register';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to the currentUser observable to update the view when the user changes
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  // logout(): void {
  //   this.authService.logout();
  // }
  logout(event: Event) {
    event.preventDefault();
    this.authService.logout();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }
 
}




// import { CommonModule } from '@angular/common';
// import { Component } from '@angular/core';
// import { User } from '../../models/Register';
// import { Router, RouterModule } from '@angular/router';

// import { AuthService } from '../services/auth.service';


// @Component({
//   selector: 'app-navbar',
//   standalone: true,
//   imports: [CommonModule,RouterModule],
//   templateUrl: './navbar.component.html',
//   styleUrl: './navbar.component.css'
// })
// export class NavbarComponent {
//   currentUser: User | null = null;

//   constructor(
//     private authService: AuthService,
//     private router: Router
//   ) {
//     this.authService.currentUser.subscribe(x => this.currentUser = x);
//   }

//   ngOnInit(): void {
//   }

//   logout() {
//     this.authService.logout();
//     this.router.navigate(['/login']);
//   }

//   isAdmin(): boolean {
//     return this.authService.isAdmin();
//   }

//   isLoggedIn(): boolean {
//     return this.authService.isLoggedIn();
//   }
// }
