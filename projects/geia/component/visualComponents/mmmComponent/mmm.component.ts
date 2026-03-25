import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-conponent-mmm',
  templateUrl: './mmm.component.html',
  styleUrls: ['./mmm.component.scss'],
})
export class MMMComponent {
  @Output() emitNew = new EventEmitter<void>();
  @Output() emitFind = new EventEmitter<void>();

  @Input() ImpNew: boolean = false;
  @Input() ImpFind: boolean = false;

  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = false;

  constructor() {}

  onNew() {}

  onFind() {}

  onInput (event: string) {

  }
}
