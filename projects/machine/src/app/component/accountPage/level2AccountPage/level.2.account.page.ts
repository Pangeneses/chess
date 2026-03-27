import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-level-2-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.2.account.page.html',
  styleUrls: ['./level.2.account.page.scss'],
})
export class Level2AccountPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}