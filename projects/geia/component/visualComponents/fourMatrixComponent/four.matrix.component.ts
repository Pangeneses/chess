import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-four-matrix',
  templateUrl: './four.matrix.component.html',
  styleUrls: ['./four.matrix.component.scss'],
})
export class FourMatrixComponent {
  @Input() matrix: string[] = Array(16).fill('0');

  value: string[] = Array(16).fill('0');

  onInput(event: any, index: number) {
    let value = event.target.value;

    value = value.replace(/[^0-9.\-]/g, '');
    value = value.replace(/(?!^)-/g, '');

    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }

    if (value !== '' && value !== '-' && value !== '.') {
      const f32 = new Float32Array(1);
      f32[0] = parseFloat(value);
      value = f32[0].toString();
    }

    this.matrix[index] = value;
    event.target.value = value;
  }
}
