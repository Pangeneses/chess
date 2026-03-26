import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-level-2-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.2.account.component.html',
  styleUrls: ['./level.2.account.component.scss'],
})
export class Level2AccountPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}