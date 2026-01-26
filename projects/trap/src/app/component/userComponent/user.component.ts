import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { UserService } from 'src/app/services/userService/user.service';

@Component({
  selector: 'app-component-user',
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss']
})
export class UserComponent implements OnInit {

  @Output() loginSuccess = new EventEmitter<void>();

  userForm!: FormGroup;
  isLoginMode = true;
  isLoading = false;
  errorMessage = '';

  constructor(
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.userForm = this.userService.formBuilder();    
  }

  toggleMode(): void {
    this.isLoginMode = !this.isLoginMode;
    this.errorMessage = '';
    this.userForm.reset();
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    if (this.isLoginMode) {
      this.login();
    } else {
      this.register();
    }
  }

  private login(): void {
    const loginRequest = this.userService.loginUser(this.userForm);

    if (!loginRequest) {
      this.isLoading = false;
      return;
    }

    loginRequest.subscribe({
      next: (response) => {
        if (response.success) {
          const userForm = this.userService.toForm(response.user);
          this.userService.setCurrentUser(userForm);
          // Emit success to parent (app.component)
          this.loginSuccess.emit();
        } else {
          this.errorMessage = response.message || 'Login failed';
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Login failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private register(): void {
    const createRequest = this.userService.createUser(this.userForm);

    if (!createRequest) {
      this.isLoading = false;
      return;
    }

    createRequest.subscribe({
      next: (response) => {
        if (response.success) {
          // Auto-login after registration
          const userForm = this.userService.toForm(response.user);
          this.userService.setCurrentUser(userForm);
          // Emit success to parent (app.component)
          this.loginSuccess.emit();
        } else {
          this.errorMessage = response.message || 'Registration failed';
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  get userName() { return this.userForm.get('UserName'); }
  get userEmail() { return this.userForm.get('UserEmail'); }
  get userPassword() { return this.userForm.get('UserPassword'); }
  get userReEnter() { return this.userForm.get('UserReEnter'); }
}