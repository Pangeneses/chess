import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-archive-uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './archive.uri.page.html',
  styleUrls: ['./archive.uri.page.scss'],
})
export class ArchiveURIPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}