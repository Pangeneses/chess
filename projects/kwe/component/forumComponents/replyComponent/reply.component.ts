import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';

import { DocumentComponent } from '../../../component/utilityComponents/documentComponent/document.component';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-reply',
  imports: [CommonModule, DocumentComponent],
  templateUrl: './reply.component.html',
  styleUrl: './reply.component.scss',
})
export class ReplyComponent implements AfterViewInit {
  @Output() contentChange = new EventEmitter<string>();

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  @Input() CurrentUser: UserExtended | null = null;
  richTextContent: string = '';

  constructor(
    public cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.cdr.detectChanges();
  }

}