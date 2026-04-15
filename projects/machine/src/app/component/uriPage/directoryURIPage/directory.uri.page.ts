import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-directory.uri',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './directory.uri.page.html',
  styleUrls: ['./directory.uri.page.scss'],
})
export class DirectoryURIPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
