import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-level-1-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.1.account.page.html',
  styleUrls: ['./level.1.account.page.scss'],
})
export class Level1AccountPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}
