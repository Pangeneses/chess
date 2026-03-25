import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-text',
  templateUrl: './text.component.html',
  styleUrls: ['./text.component.scss'],
})
export class TextComponent {
  @Output() emitNew = new EventEmitter<void>();
  @Output() emitFind = new EventEmitter<void>();

  @Input() ImpNew: boolean = false;
  @Input() ImpFind: boolean = false;

  @Input() placeholder: string = '';
  @Input() txt: string = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onNew() {}

  onFind() {}

  onInput(event: any) {}
}
