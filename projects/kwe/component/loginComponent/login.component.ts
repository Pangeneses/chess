import { CommonModule } from '@angular/common';
import { Component, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';

import { LoginUserService } from '../../service/loginService/login.service';

@Component({
  selector: 'lib-component-login',
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {

  @Output() notify = new EventEmitter<void>();

  @ViewChild('userName')
  userName!: ElementRef<HTMLInputElement>;

  @ViewChild('password')
  password!: ElementRef<HTMLInputElement>;

  constructor(
    private loginUserService: LoginUserService,
  ) { }

  isLoginFailed = false;

  errorMessage = '';

  onLogin() {
    this.errorMessage = '';

    this.loginUserService
      .loginUser(this.userName.nativeElement.value, this.password.nativeElement.value)
      .subscribe({
        next: () => {
          this.notify.emit();
        },
        error: (err) => {
          this.errorMessage = err.message;
        }
      });
  }

}
