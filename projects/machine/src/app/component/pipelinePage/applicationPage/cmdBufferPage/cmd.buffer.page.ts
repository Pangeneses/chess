import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-cmd.buffer',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './cmd.buffer.page.html',
  styleUrls: ['./cmd.buffer.page.scss'],
})
export class cmd.buffer {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
