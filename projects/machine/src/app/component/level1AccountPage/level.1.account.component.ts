import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-level-1-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.1.account.component.html',
  styleUrls: ['./level.1.account.component.scss'],
})
export class Level1AccountPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}
