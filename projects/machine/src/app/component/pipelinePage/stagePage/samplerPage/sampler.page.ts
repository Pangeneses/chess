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
  selector: 'app-page-sampler',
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
    in
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './sampler.page.html',
  styleUrls: ['./sampler.page.scss'],
})
export class SamplerPage {
  form = new FormGroup({});

  filterType: string[] = ['nearest', 'linear'];

  addressMode: string[] = ['repeat', 'mirrored', 'clamp', 'border'];

  comparisonMode: string[] = ['never', 'less', 'equal', 'lessOrEqual', 'greaterOrEqual', 'always'];

  borderColor: string[] = ['floatTransparentBlack', 'intTransparentBlack', 'floatOpaqueBlack', 'intOpaqueBlack', 'floatOpaqueWhite', 'intOpaqueWhite'];

  constructor() {}

  onUpdate() {}
}
