import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-archive-uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './archive.uri.component.html',
  styleUrls: ['./archive.uri.component.scss'],
})
export class ArchiveURIPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}