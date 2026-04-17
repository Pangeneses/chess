import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-id',
  templateUrl: './id.component.html',
  styleUrls: ['./id.component.scss'],
})
export class IDComponent {
  @Output() emitNew = new EventEmitter<void>();
  
  @Output() emitIndexed = new EventEmitter<string>();

  @Input() label: string = '';
  
  @Input() txt: string = '';
  @Input() listview: string[] = [];

  @Input() index = 0;

  constructor() {
    if(this.listview.length === 0) this.listview[0] = this.txt; 
  }

  onNew() {
    this.emitNew.emit();
  }

  onUp() {
    if (this.index >= this.listview.length - 1) {
      return;
    }
    this.index = this.index + 1;
    this.txt = this.listview[this.index];
    this.emitIndexed.emit(this.txt);
  }

  onDown() {
    if (this.index === 0) {
      return;
    }
    this.index = this.index - 1;
    this.txt = this.listview[this.index];
    this.emitIndexed.emit(this.txt);
  }
}
