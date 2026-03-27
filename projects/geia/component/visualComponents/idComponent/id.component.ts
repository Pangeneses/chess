import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-id',
  templateUrl: './id.component.html',
  styleUrls: ['./id.component.scss'],
})
export class IDComponent {
  @Output() emitSearch = new EventEmitter<void>();

  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onSearch() {
    this.emitSearch.emit();
  }

  onInput(event: any) {
    event.replace(/[^A-Za-z0-9]/g, '');
    return ;
  }
}