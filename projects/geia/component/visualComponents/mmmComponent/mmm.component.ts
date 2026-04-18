import { Component, OnChanges, Output, Input, EventEmitter } from '@angular/core';

export type MMM = [number, number, number];

@Component({
  selector: 'app-component-mmm',
  templateUrl: './mmm.component.html',
  styleUrls: ['./mmm.component.scss'],
})
export class MMMComponent implements OnChanges {
  @Input() label: string = '';
  @Input() txt: string = '';

  value = '';

  mmm: MMM = [0, 0, 0];

  mil = 0;
  maj = 0;
  min = 0;

  isValid = false;

  constructor() {
    this.isValid = true;

    this.mil = 0;
    this.maj = 0;
    this.min = 0;

    this.value = this.mil + '.' + this.pad(this.maj) + '.' + this.pad(this.min);
    this.txt = this.value;
  }

  ngOnChanges() {
    this.mil = this.mmm[0];
    this.maj = this.mmm[1];
    this.min = this.mmm[2];

    this.value = this.mil + '.' + this.pad(this.maj) + '.' + this.pad(this.min);
    this.txt = this.value;
  }

  private pad(n: number): string {
    return n.toString().padStart(3, '0');
  }

  onMil() {
    this.mil = this.mil + 1;

    this.value = this.mil + '.' + this.pad(this.maj) + '.' + this.pad(this.min);

    this.txt = this.value;
  }

  onMaj() {
    this.maj = this.maj + 1;

    this.value = this.mil + '.' + this.pad(this.maj) + '.' + this.pad(this.min);

    this.txt = this.value;
  }

  onMin() {
    this.min = this.min + 1;

    this.value = this.mil + '.' + this.pad(this.maj) + '.' + this.pad(this.min);

    this.txt = this.value;
  }
}
