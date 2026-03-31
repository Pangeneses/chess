import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-label',
  templateUrl: './label.component.html',
  styleUrls: ['./label.component.scss'],
})
export class LabelComponent {
  @Input() label: string = '';

  constructor() {
  }
}
