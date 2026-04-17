import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-block',
  templateUrl: './block.component.html',
  styleUrls: ['./block.component.scss'],
})
export class BlockComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  isValid = true;

  constructor() {
    this.isValid = true;
  }
  
  onInput(event: any) {
    this.txt = event.target.value;
  }
}
