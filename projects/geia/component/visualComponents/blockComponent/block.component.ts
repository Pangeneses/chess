import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-conponent-block',
  templateUrl: './block.component.html',
  styleUrls: ['./block.component.scss'],
})
export class BlockComponent {

  @Input() label: string = '';
  @Input() txt: string = '';

  constructor() {
  }
}
