import { Component, OnChanges, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnChanges {
  @Output() emitSelected = new EventEmitter<void>();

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

  onNew() {}

  onFind() {}

  onInput(event: any) {}
}
