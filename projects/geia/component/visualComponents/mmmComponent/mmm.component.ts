import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-mmm',
  templateUrl: './mmm.component.html',
  styleUrls: ['./mmm.component.scss'],
})
export class MMMComponent {
  @Output() emitNext = new EventEmitter<void>();

  @Input() label: string = '';
  @Input() txt: string = '';

  mil = 0;
  maj = 0;
  min = 0; 

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onInput(event: any) {}
}
