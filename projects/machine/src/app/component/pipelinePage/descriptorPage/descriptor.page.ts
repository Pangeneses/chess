import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-descriptor',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './descriptor.page.html',
  styleUrls: ['./descriptor.page.scss'],
})
export class DescriptorPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
