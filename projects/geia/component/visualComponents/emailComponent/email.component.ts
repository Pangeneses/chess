import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.scss'],
})
export class EmailComponent {
  @Input() label = '';
  @Input() txt = '';

  value = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }
  
  ngOnChanges() {
    this.value = this.txt;
    this.isValid = this.validateEmail(this.value);
    if(!this.isValid) {
      this.value = '';
      this.txt = '';
      this.isValid = false;
    }
  }

  onInput(event: any): void {
    this.value = event.target.value.trim();
    this.isValid = this.validateEmail(this.txt);
    if(!this.isValid) {
      this.value = '';
      this.txt = '';
      this.isValid = false;
    } else {
      this.txt = this.value;
    }
  }

  private validateEmail(v: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
}
