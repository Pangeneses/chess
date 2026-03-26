import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-numeric',
  templateUrl: './numeric.component.html',
  styleUrls: ['./numeric.component.scss'],
})
export class NumericComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = true;

  constructor() {
    this.isValid = true;
  }

  onInput(event: any) {
    event.replace(/[^0-9]/g, '');
    return ;
  }
}