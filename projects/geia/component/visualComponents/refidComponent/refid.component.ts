import { Component, Output, Input, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-refid',
  imports: [FormsModule],
  templateUrl: './refid.component.html',
  styleUrls: ['./refid.component.scss'],
})
export class RefIDComponent {
  @Output() emitAdd = new EventEmitter<string>();
  @Output() emitRemove = new EventEmitter<string>();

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

  isAddModal = false;

  isRemoveModal = false;

  index = 0;
  id = '';

  onAdd() {
    this.id = '';
    this.isAddModal = true;
  }

  onAddRefID() {
    if (!/^[0-9a-fA-F]{32}$/.test(this.id)) return;
    this.isAddModal = false;
    this.emitNew.emit(this.id);
  }

  onAddCancel() {
    this.isAddModal = false;
  }

  onRemove() {
    this.id = this.listView[this.index];
    this.isRemoveModal = true;
  }

  onRemoveRefID() {
    if (!/^[0-9a-fA-F]{32}$/.test(this.id)) return;
    this.isRemoveModal = false;
    this.emitRemove.emit(this.id);
  }

  onRemoveCancel() {
    this.isRemoveModal = false;
  }

  onUp() {
    if(!(this.index < this.listView.length - 1)){
      return;
    }
    this.index += 1;
    this.id = this.listView[this.index];
  }

  onDown() {
    if(!(this.index > 0)){
      return;
    }
    this.index -= 1;
    this.id = this.listView[this.index];
  }


}