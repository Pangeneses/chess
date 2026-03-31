import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-render-target',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './render.target.page.html',
  styleUrls: ['./render.target.page.scss'],
})
export class RenderTargetPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
