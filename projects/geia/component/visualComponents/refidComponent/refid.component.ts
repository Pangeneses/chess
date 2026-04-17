import { Component, Output, Input, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-refid',
  imports: [FormsModule],
  templateUrl: './refid.component.html',
  styleUrls: ['./refid.component.scss'],
})
export class RefIDComponent {
  @Output() emitNew = new EventEmitter<string>();

  @Input() label: string = '';
  @Input() txt: string = '';

  listView: string[] = [];

  @Input() set list(val: string[]) {
    this.listView = val;
    this.txt = val.join('; ').trimEnd();
  }

  trackByIndex(index: number): number {
    return index;
  }

  isModal = false;

  id = '';

  onNew() {
    this.id = '';
    this.isModal = true;
  }

  addNewRefID() {
    if (!/^[0-9a-fA-F]{32}$/.test(this.id)) return;
    this.isModal = false;
    this.emitNew.emit(this.id);
  }

  cancel() {
    this.isModal = false;
  }
}