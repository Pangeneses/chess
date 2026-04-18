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
  @Input() txt: string = '';

  value = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  ngOnChanges() {
    if (!this.txt && this.list.length > 0) {
      this.value = this.list[0];
      this.txt = this.value;
    } else {
      this.value = this.txt;
    }

  }

  onInput(event: any) {
    this.value = event.target.value;
    this.txt = this.value;
  }
}

