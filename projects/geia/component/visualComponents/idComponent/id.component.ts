import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-id',
  templateUrl: './id.component.html',
  styleUrls: ['./id.component.scss'],
})
export class IDComponent {
  @Output() emitIndexed = new EventEmitter<number>();
  @Output() emitNew = new EventEmitter<void>();

  @Input() label: string = '';
  @Input() txt: string = '';
  @Input() index = 0;

  constructor() {
  }

  onNew() {
    this.emitNew.emit();
  }

  onUp() {
    this.index = this.index + 1;
    this.txt = this.index.toString();
    this.emitIndexed.emit(this.index);
  }

  onDown() {
    if (this.index === 0) {
      return;
    }
    this.index = this.index - 1;
    this.txt = this.index.toString();
    this.emitIndexed.emit(this.index);
  }
}
