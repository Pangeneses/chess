import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { PassportComponent } from '@kwe/component/passportComponent/passport.component';

import { UserService } from '@kwe/service/userService/user.service';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-header',
  imports: [PassportComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.baphomet.public;

  userForm: FormGroup | null = null;

  usersName = '';

  constructor(
    private router: Router,
    public userService: UserService,
  ) { }

  ngOnInit(): void {
    
    this.userService.currentUser$.subscribe((userForm) => {
    
      this.userForm = userForm;
      
      if (userForm) {
        this.usersName = userForm.get('UserName')?.value || 'Guest';
        console.log('User name:', this.usersName);
      } else {
        this.usersName = '';
        console.log('No user logged in');
      }
    
    });
  
  }

  onPassport(): void {

    this.isPassport = true;

  }

  onClosePassport() {

    this.isPassport = false;

  }

  onNavigate001(): void {

    this.router.navigate(['/forum']);

  }

  onNavigate002(): void {

    this.router.navigate(['/repository']);

  }

  onNavigate003(): void {

    this.router.navigate(['/video']);

  }

  onNavigate004(): void {

    this.router.navigate(['/stream']);

  }

  onNavigate005(): void {

    window.location.href = 'https://houseofreddragon.com';

  }

  isPassport = false;

}
