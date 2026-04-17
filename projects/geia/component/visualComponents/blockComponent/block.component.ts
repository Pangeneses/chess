import { Component, OnChanges, Input } from '@angular/core';

@Component({
  selector: 'app-component-block',
  templateUrl: './block.component.html',
  styleUrls: ['./block.component.scss'],
})
export class BlockComponent implements OnChanges {
  @Input() label: string = '';
  @Input() txt: string = '';

  value: string = '';

  constructor() {
  }
  
  ngOnChanges() {
    this.value = this.txt;
  }

  onInput(event: any) {
    this.value = event.target.value;
    this.txt = this.value;
  }
}
