import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-component-uuid',
  templateUrl: './uuid.component.html',
  styleUrls: ['./uuid.component.scss'],
})
export class UuidComponent {
  @Input() label: string = '';
  @Input() txt: string = '';

  constructor() {
  }

}
