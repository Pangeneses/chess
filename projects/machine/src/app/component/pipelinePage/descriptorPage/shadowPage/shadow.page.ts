import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-shadow',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './shadow.page.html',
  styleUrls: ['./shadow.page.scss'],
})
export class ShadowPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
