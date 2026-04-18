import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-boolean',
  templateUrl: './boolean.component.html',
  styleUrls: ['./boolean.component.scss'],
})
export class BooleanComponent {
  @Input() label: string = '';
  @Input() bool: boolean = false;

  value = false;

  constructor() {
  }

  onUp() {
    this.value = true;
    this.bool = this.value;
  }

  onDown() {
    this.value = false;
    this.bool = this.value;
  }
}
