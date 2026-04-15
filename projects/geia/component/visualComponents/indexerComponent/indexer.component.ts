import { Component, OnChanges, Output, Input, EventEmitter, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-component-indexer',
  templateUrl: './indexer.component.html',
  styleUrls: ['./indexer.component.scss'],
})
export class IndexerComponent implements OnChanges {
  @Output() emitIndexed = new EventEmitter<number>();

  @Input() label: string = '';
  @Input() txt: string = '0';

  isValid = false;

  index = 0;
  selected = '';

  constructor() {
    this.isValid = true;
  }

  ngOnChanges() {
    this.index = Number(this.txt);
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
