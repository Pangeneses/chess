import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-instance',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    LabelComponent,
    BlockComponent,
    NumericComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './instance.page.html',
  styleUrls: ['./instance.page.scss'],
})
export class InstancePage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
