import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { OptionsComponent } from '../optionsComponent/options.component';

import { UserService } from 'src/app/services/userService/user.service';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-header',
  imports: [OptionsComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.trap.public;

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

  onOptions(): void {

    this.isOptions = true;

  }

  onCloseOptions() {

    this.isOptions = false;

  }

  onNavigate001(): void {

    this.router.navigate(['/videos']);

  }

  onNavigate002(): void {

    this.router.navigate(['/stream']);

  }

  onNavigate003(): void {

    window.location.href = 'https://houseofreddragon.com';

  }

  isOptions = false;

}
