import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-radio',
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss'],
})
export class RadioComponent {
  @Output() emitNew = new EventEmitter<void>();
  @Output() emitFind = new EventEmitter<void>();

  @Input() ImpNew: boolean = false;
  @Input() ImpFind: boolean = false;

  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onNew() {}

  onFind() {}

  onInput() {}
}
