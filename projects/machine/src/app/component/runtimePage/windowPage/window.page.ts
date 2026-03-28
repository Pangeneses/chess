import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';

@Component({
  selector: 'app-page-window',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    NumericComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './window.page.html',
  styleUrls: ['./window.page.scss'],
})
export class WindowPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}