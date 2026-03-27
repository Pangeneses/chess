import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-directory.uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './directory.uri.page.html',
  styleUrls: ['./directory.uri.page.scss'],
})
export class DirectoryURIPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}