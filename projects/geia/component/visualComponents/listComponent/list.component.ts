import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-conponent-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent {

  @Output() emitNew = new EventEmitter<void>();
  @Output() emitFind = new EventEmitter<void>();

  @Input() ImpNew: boolean = false;
  @Input() ImpFind: boolean = false;

  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = false;

  constructor() {
  }

  onNew() {

  }

  onFind () {

  }

  onInput (event: string) {

  }
}
