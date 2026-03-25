import { Component, OnChanges, Output, Input, EventEmitter } from '@angular/core';

export type MMM = [number, number, number];

@Component({
  selector: 'app-component-mmm',
  templateUrl: './mmm.component.html',
  styleUrls: ['./mmm.component.scss'],
})
export class MMMComponent implements OnChanges {
  @Output() emitNext = new EventEmitter<void>();

  @Input() label: string = '';
  @Input() mmm: MMM = [0, 0, 0];
  
  txt: string = '';

  mil = 0;
  maj = 0;
  min = 0; 

  isValid = false;

  constructor() {
    this.isValid = true;

    this.mil = 0;
    this.maj = 0;
    this.min = 0;

    this.txt = this.mil + '.' + this.maj + '.' + this.min;
  }

  ngOnChanges() {
    this.mil = this.mmm[0];
    this.maj = this.mmm[1];
    this.min = this.mmm[2];
  }

  onMil() {
    this.mil = this.mil + 1;

    this.txt = this.mil + '.' + this.maj + '.' + this.min;

    this.emitNext.emit();
  }

  onMaj() {
    this.maj = this.maj + 1;

    this.txt = this.mil + '.' + this.maj + '.' + this.min;

    this.emitNext.emit();
  }

  onMin() {
    this.min = this.min + 1;

    this.txt = this.mil + '.' + this.maj + '.' + this.min;

    this.emitNext.emit();
  }
}
