import { Component } from '@angular/core';
import { User } from '../../models/Register';
import { FormsModule } from '@angular/forms';
import {CommonModule} from '@angular/common'
import {RouterModule} from '@angular/router'
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,FormsModule,RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  currentUser: User | null = null;
  isAdmin = false;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAdmin = this.authService.isAdmin();
    });
  }

  requestAdmin(){
    localStorage.setItem('adminRequest','true');
  }

  logout() {
    this.authService.logout();
  }
}
