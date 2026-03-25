import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-postal-code',
  templateUrl: './postal.code.component.html',
  styleUrls: ['./postal.code.component.scss'],
})
export class PostalCodeComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onNew() {}

  onFind() {}

  onInput(event: any) {}
}
