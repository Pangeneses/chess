import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-indexer',
  templateUrl: './indexer.component.html',
  styleUrls: ['./indexer.component.scss'],
})
export class BooleanComponent {
  @Output() emitBoolean = new EventEmitter<boolean>();

  @Input() bool: boolean = false;

  @Input() label: string = '';

  constructor() {
  }

  onUp() {
    this.bool = true;
    this.emitBoolean.emit(this.bool);
  }

  onDown() {
    this.bool = false;
    this.emitBoolean.emit(this.bool);
  }
}
