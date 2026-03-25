import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-indexer',
  templateUrl: './indexer.component.html',
  styleUrls: ['./indexer.component.scss'],
})
export class IndexerComponent {
  @Output() emitIndexed = new EventEmitter<number>();

  @Input() list: string[] = [];

  @Input() label: string = '';

  isValid = false;

  index = 0;
  selected = this.list[this.index];

  constructor() {
    this.isValid = true;
  }

  onUp() {
    if (this.index + 1 !== this.list.length) {
      return;
    }
    this.index = this.index + 1;
    this.emitIndexed.emit(this.index);
  }

  onDown() {
    if (this.index === 0) {
      return;
    }
    this.index = this.index - 1;
    this.emitIndexed.emit(this.index);
  }
}
