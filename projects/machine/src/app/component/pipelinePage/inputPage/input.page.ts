import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-input',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    BlockComponent,
    NumericComponent,
    BooleanComponent,
    IndexerComponent,
    ListComponent,
    LabelComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './input.page.html',
  styleUrls: ['./input.page.scss'],
})
export class InputPage {
  form: FormGroup = new FormGroup({});

  inputStageType: string[] = ['vertex', 'mesh', 'none'];

  rateType: string[] = ['vertex', 'instance'];

  topology: string[] = ['triangles', 'triangle_strip', 'lines', 'line_strip', 'points', 'patches'];

  indexType: string[] = ['uint16', 'uint32', 'null'];

  attributeCount: number[] = [0];

  bufferCount: number[] = [0];

  constructor() {}

  onUpdate() {}
}
