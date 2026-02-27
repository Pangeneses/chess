import { CommonModule } from '@angular/common';
import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';

import { UserService } from '../../../service/userService/user.service';

import { DocumentComponent } from '../../../component/utilityComponents/documentComponent/document.component';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-reply',
  imports: [CommonModule, DocumentComponent],
  templateUrl: './reply.component.html',
  styleUrl: './reply.component.scss',
})
export class ReplyComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  @Input() richTextContent: string = '';

  CurrentUser: UserExtended | null = null;

  constructor(
    private userService: UserService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }
    });
  }
}