import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';
import { ToastService } from '../services/toast.service';
import { UserDTO } from '../../models/Register';
@Component({
  selector: 'app-users',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent {
  users: UserDTO[] = [];
  availableRoles = ['User', 'Admin'];
  currentUser: UserDTO = this.getEmptyUser();
  isEditMode = false;
  loading = false;
  saving = false;
  // adminRequest=localStorage.getItem('adminRequest');

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        console.log(data);
        this.loading = false;
      },
      error: (err) => {
        this.toastService.show('Error loading users', 'error');
        this.loading = false;
      }
    });
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentUser = this.getEmptyUser();
  }

  editUser(user: UserDTO) {
    this.isEditMode = true;
  
    this.currentUser = {
      userId:user.userId,
      userName: user.userName,  // Map UserName to userName
      email: user.email,        // Map Email to email
      password: user.password,  // Map Password to password
      role: user.role,          // If 'role' is also required, keep it
    };
  }

  // makeAdmin(user:UserDTO){
  //   console.log(user)
  //     this.userService.requestAdmin(user.userId!, user).subscribe({
  //       next: (response) => {
  //         this.toastService.show('User promoted successfully!', 'success');
  //         this.loadUsers(); // Reload users after update
  //         this.saving = false;
  //       },
  //       error: (err) => {
  //         this.toastService.show('Error promoting user', 'error');
  //         this.saving = false;
  //       }
  //     });
    
  // }
  

  saveUser(form: any) {
    if (form.valid) {
      this.saving = true;

      const user: UserDTO = {
        userName: this.currentUser.userName,
        email: this.currentUser.email,
        role: this.currentUser.role
      };
      console.log(this.currentUser);
      if (this.isEditMode) {
        this.userService.updateUser(this.currentUser.userId!, user).subscribe({
          next: (response) => {
            this.toastService.show('User updated successfully!', 'success');
            this.loadUsers(); // Reload users after update
            this.saving = false;
            this.closeModal();
          },
          error: (err) => {
            this.toastService.show('Error updating user', 'error');
            this.saving = false;
          }
        });
      } else {
        this.userService.createUser(this.currentUser, this.currentUser.role).subscribe({
          next: (response) => {
            this.toastService.show('User added successfully!', 'success');
            this.loadUsers(); // Reload users after adding
            this.saving = false;
            this.closeModal();
          },
          error: (err) => {
            this.toastService.show('Error adding user', 'error');
            this.saving = false;
          }
        });
      }
    }
    this.formReset(form);
  }
  formReset(form: any) {
    form.resetForm();
    Object.keys(form.controls).forEach(controlName => {
      const control = form.controls[controlName];
      control.markAsPristine();
      control.markAsUntouched();
      control.updateValueAndValidity();
    });
  }

  deleteUser(userId: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(userId).subscribe({
        next: () => {
          this.toastService.show('User deleted successfully!', 'success');
          this.loadUsers(); // Reload users after deletion
        },
        error: (err) => {
          this.toastService.show('Error deleting user', 'error');
        }
      });
    }
  }

  logout() {
    this.authService.logout();
  }

  private closeModal() {
    const modal = document.getElementById('userModal');
    if (modal) {
      const bsModal = (window as any).bootstrap.Modal.getInstance(modal);
      if (bsModal) {
        bsModal.hide();
      }
    }
  }

  private getEmptyUser(): UserDTO {
    return {
      userName: '',
      email: '',
      role: ''
    };
  }
}
