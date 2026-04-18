import { Component, Input, OnChanges } from '@angular/core';

@Component({
  selector: 'app-component-postal-code',
  templateUrl: './postal.code.component.html',
  styleUrls: ['./postal.code.component.scss'],
})
export class PostalCodeComponent implements OnChanges {
  @Input() label: string = '';
  @Input() txt: string = '';

  value = '';

  isValid = true;

  constructor() {}

  ngOnChanges() {
    this.isValid = !/[^A-Za-z0-9]/g.test(this.txt);

    if (this.isValid) {
      this.value = this.txt;
    } else {      
      this.value = '';
    }
  }

  onInput(event: any) {
    this.isValid = !/[^A-Za-z0-9]/g.test(this.value);

    if (this.isValid) {
      this.txt = this.value;
    } else {      
      this.txt = '';
    }
  }
}
