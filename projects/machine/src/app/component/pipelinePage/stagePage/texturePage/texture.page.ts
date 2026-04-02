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
  selector: 'app-page-texture',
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
  templateUrl: './texture.page.html',
  styleUrls: ['./texture.page.scss'],
})
export class TexturePage {
  form = new FormGroup({});

  textureType: string[] = [
    "2D", 
    "3D", 
    "Cube", 
    "Array2D", 
    "ArrayCube", 
    "Video", 
    "Staging"
  ]

  constructor() {}

  onUpdate() {}
}
