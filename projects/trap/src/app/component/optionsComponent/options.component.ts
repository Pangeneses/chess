import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-options',
  imports: [],
  templateUrl: './options.component.html',
  styleUrl: './options.component.scss',
})
export class OptionsComponent {

  constructor() { }

  @Output() notify = new EventEmitter<boolean>();

  onClose() {

    this.notify.emit(true);

  }

}