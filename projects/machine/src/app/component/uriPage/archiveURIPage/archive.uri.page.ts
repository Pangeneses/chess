import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-archive-uri',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './archive.uri.page.html',
  styleUrls: ['./archive.uri.page.scss'],
})
export class ArchiveURIPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
