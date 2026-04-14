import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-gfx-buffer',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    LabelComponent,
    NumericComponent,
    IndexerComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './gfx.buffer.page.html',
  styleUrls: ['./gfx.buffer.page.scss'],
})
export class GfxBufferPage {
  form = new FormGroup({});

  memoryTypeCount: number[] = [0];

  memoryHeapCount: number[] = [0];

  constructor() {}

  onUpdate() {}
}
