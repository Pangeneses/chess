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
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-output',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    BlockComponent,
    ListComponent,
    IndexerComponent,
    BooleanComponent,
    LabelComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './output.page.html',
  styleUrls: ['./output.page.scss'],
})
export class OutputPage {
  form: FormGroup = new FormGroup({});

  outputStageTpye: string[] = ['raster', 'none'];

  depthAttachmentFormat: string[] = ['D16', 'D24S8', 'D32F', 'null'];

  comparisonOp: string[] = ['never', 'less', 'equal', 'lessOrEqual', 'greater', 'notEqual', 'greaterOrEqual', 'always'];

  colorAttachmentCount: number[] = [0];

  constructor() {}

  onUpdate() {}
}
