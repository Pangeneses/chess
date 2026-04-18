import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-numeric',
  templateUrl: './numeric.component.html',
  styleUrls: ['./numeric.component.scss'],
})
export class NumericComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  value = 0;

  constructor() {
  }

  onInput(event: any) {
    event.replace(/[^0-9]/g, '');
    this.value = event;
    this.txt = this.value.toString();
    return ;
  }
}