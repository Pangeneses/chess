import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { PassportComponent } from '@kwe/component/passportComponent/passport.component'

import { UserService } from '@kwe/service/userService/user.service';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-header',
  imports: [PassportComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.reds.public;

  userForm: FormGroup | null = null;

  usersName = '';

  constructor(
    private router: Router,
    public userService: UserService,
  ) { }

  ngOnInit(): void {

    this.userService.currentUser$.subscribe((userForm) => {

      this.userForm = userForm;

    });

    const first = this.userForm?.get('FirstName')?.value || '';
    const last = this.userForm?.get('LastName')?.value || '';

    this.usersName = `${first} ${last}`.trim();

    if (this.router.url === '/headlines' || this.router.url === '') {

      this.isHome = true;

    } else {

      this.isHome = false;

    }

  }

  onOpenPassport(): void {

    this.isOptions = true;

  }

  onClosePassport() {

    this.isOptions = false;

  }

  isHome = true;

  onNavigate001(): void {

    this.router.navigate(['/forum']);

    this.isHome = false;

  }

  onNavigate002(): void {

    this.router.navigate(['/repository']);

    this.isHome = false;

  }

  onNavigate003(): void {

    window.location.href = 'https://houseofreddragon.com';

    this.isHome = false;

  }

  onNavigate004(): void {

    this.router.navigate(['/headlines']);

    this.isHome = true;

  }

  isOptions = false;

}
