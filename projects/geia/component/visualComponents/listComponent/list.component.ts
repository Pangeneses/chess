import { Component, OnChanges, Output, Input, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-list',
  imports: [FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnChanges {
  @Output() emitSelected = new EventEmitter<string>();

  @Input() list: string[] = [];
  @Input() label: string = '';
  @Input() selected: string = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  ngOnChanges() {
    if (!this.selected && this.list.length > 0) {
      this.selected = this.list[0];
    }
  }

  onInput(event: any) {
    this.emitSelected.emit(this.selected);
  }
}

