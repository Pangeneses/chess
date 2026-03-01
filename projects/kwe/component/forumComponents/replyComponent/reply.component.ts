import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';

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
  @Output() contentChange = new EventEmitter<string>();

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  @Input() CurrentUser: UserExtended | null = null;
  richTextContent: string = '';

  constructor() {}

}