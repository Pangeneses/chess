import { Component, OnChanges, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-indexer',
  templateUrl: './indexer.component.html',
  styleUrls: ['./indexer.component.scss'],
})
export class IndexerComponent implements OnChanges {
  @Output() emitIndexed = new EventEmitter<number>();

  @Input() list: string[] = [];

  @Input() label: string = '';

  isValid = false;

  index = 0;
  selected = '';

  constructor() {
    this.isValid = true;
  }

  ngOnChanges() {
    if (!this.selected && this.list.length > 0) {
      this.selected = this.list[0];
    }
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
