import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-level-3-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.3.account.page.html',
  styleUrls: ['./level.3.account.page.scss'],
})
export class Level3AccountPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}