import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-address',
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.scss'],
})
export class AddressComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = true;

  constructor() {
    this.isValid = true;
  }

  onInput(event: any) {
    let value: string = event.target.value;

    value = value.replace(/[^A-Za-z0-9\-#\.]/g, '');

    value = value.slice(0, 64);

    this.txt = value;
  }
}
