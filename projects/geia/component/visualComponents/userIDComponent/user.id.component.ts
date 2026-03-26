import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-user-id',
  templateUrl: './user.id.component.html',
  styleUrls: ['./user.id.component.scss'],
})
export class UserIDComponent {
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