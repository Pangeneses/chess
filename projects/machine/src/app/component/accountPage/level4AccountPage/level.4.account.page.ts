import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-level-4-account',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './level.4.account.page.html',
  styleUrls: ['./level.4.account.page.scss'],
})
export class Level4AccountPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}