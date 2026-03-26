import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-password',
  templateUrl: './password.component.html',
  styleUrls: ['./password.component.scss'],
})
export class PasswordComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  isVisible: boolean = false;

  view = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onView() {
    this.isVisible = !this.isVisible;

    if(!this.isVisible) {
      this.view = '*'.repeat(this.txt.length);
    } else {
      this.view = this.txt;
    }

  }

  onInput(event: any) {
    event.replace(/[^A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]/g, '');
    return ;
  }
}