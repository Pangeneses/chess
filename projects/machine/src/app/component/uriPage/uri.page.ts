import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './uri.page.html',
  styleUrls: ['./uri.page.scss'],
})
export class UriPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {
    
  }
}
