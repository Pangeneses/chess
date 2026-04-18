import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-url',
  templateUrl: './url.component.html',
  styleUrls: ['./url.component.scss'],
})
export class UrlComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  value = '';

  constructor() {}

  ngOnChanges() {
    this.value = this.txt;
  }

  onInput(event: any) {
    this.value = event.target.value.replace(/[^\w\-._~:/?#[\]@!$&'()*+,;=%]+/g, '');
    event.target.value = this.value;
    this.txt = this.value;
  }
}
