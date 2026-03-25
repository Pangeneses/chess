import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-postal-code',
  templateUrl: './postal.code.component.html',
  styleUrls: ['./postal.code.component.scss'],
})
export class PostalCodeComponent {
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

  onInput(event: any) {}
}
