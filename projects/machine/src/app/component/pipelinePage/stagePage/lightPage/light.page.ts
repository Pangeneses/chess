import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { FourMatrixComponent } from '@geia/component/visualComponents/fourMatrixComponent/four.matrix.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-light',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    ListComponent,
    LabelComponent,
    NumericComponent,
    BooleanComponent,
    BlockComponent,
    FourMatrixComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './light.page.html',
  styleUrls: ['./light.page.scss'],
})
export class LightPage {
  form = new FormGroup({});

  lightType: string[] = [
    "directional", 
    "point", 
    "spot", 
    "area"
  ]

  shape: string[] = [
    "rect", 
    "disk", 
    "tube"
  ]

  constructor() {}

  onUpdate() {}
}
