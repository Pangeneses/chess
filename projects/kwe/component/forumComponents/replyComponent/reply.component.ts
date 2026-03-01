import { CommonModule } from '@angular/common';
import { Component, Output, EventEmitter } from '@angular/core';

import { DocumentComponent } from '../../../component/utilityComponents/documentComponent/document.component';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-reply',
  imports: [CommonModule, DocumentComponent],
  templateUrl: './reply.component.html',
  styleUrl: './reply.component.scss',
})
export class ReplyComponent {
  @Output() contentChange = new EventEmitter<string>(); // Emit content changes

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  CurrentUser: UserExtended | null = null;
  richTextContent: string = '';

  constructor() {}

}