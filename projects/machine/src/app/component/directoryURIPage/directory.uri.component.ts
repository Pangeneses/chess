import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-directory.uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './directory.uri.component.html',
  styleUrls: ['./directory.uri.component.scss'],
})
export class DirectoryURIPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}