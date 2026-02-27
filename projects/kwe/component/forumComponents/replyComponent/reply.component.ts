import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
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
  @Output() contentChange = new EventEmitter<string>(); // Emit content changes

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  CurrentUser: UserExtended | null = null;
  richTextContent: string = ''; // Internal state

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