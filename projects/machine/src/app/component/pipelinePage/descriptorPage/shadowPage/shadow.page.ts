import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { FourMatrixComponent } from '@geia/component/visualComponents/fourMatrixComponent/four.matrix.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-shadow',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    LabelComponent,
    IndexerComponent,
    FourMatrixComponent,
    BooleanComponent,
    NumericComponent,
    BlockComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './shadow.page.html',
  styleUrls: ['./shadow.page.scss'],
})
export class ShadowPage {
  form = new FormGroup({});

  cascade: number[] = [0];

  transformMatrix: string[][] = [];

  constructor() {}

  onUpdate() {}
}
