import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-password',
  templateUrl: './password.component.html',
  styleUrls: ['./password.component.scss'],
})
export class PasswordComponent {
  @Input() label: string = '';
  txt: string = '';

  value = '';

  isVisible = false;

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onInput(event: any) {
    this.isValid = !/[^A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]/g.test(event.slice(-1));

    if (!this.isValid) {
      this.value = event.slice(-1);
    } else {
      if (this.isVisible) {
        this.txt = this.value;
      } else {
        this.value = event.slice(0, -1) + '*';
        this.txt = this.txt + event.slice(-1);
      }
    }
  }

  onView() {
    this.isVisible = !this.isVisible;

    if (!this.isVisible) {
      this.txt = this.value;
      this.value = '*'.repeat(this.value.length);
    } else {
      this.value = this.txt;
    }
  }
}
