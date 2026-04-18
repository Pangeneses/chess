import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-text',
  templateUrl: './text.component.html',
  styleUrls: ['./text.component.scss'],
})
export class TextComponent {
  @Input() placeholder: string = '';
  @Input() txt: string = '';

  value = '';

  constructor() {
  }
  
  ngOnChanges() {
    this.value = this.txt;
  }

  onInput(event: any) {
    this.value = event.target.value;
    this.txt = this.value;
  }
}
