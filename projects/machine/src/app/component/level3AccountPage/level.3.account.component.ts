import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-level-3-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.3.account.component.html',
  styleUrls: ['./level.3.account.component.scss'],
})
export class Level3AccountPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}