import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-conponent-ipv',
  templateUrl: './ipv.component.html',
  styleUrls: ['./ipv.component.scss'],
})
export class IpvComponent {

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
