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
  selector: 'app-page-queue',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    LabelComponent,
    IndexerComponent,
    NumericComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './queue.page.html',
  styleUrls: ['./queue.page.scss'],
})
export class QueuePage {
  form = new FormGroup({});

  familyProperties: number[] = [0];

  queueCreateInfoList: number[] = [0];

  queueCreateInfoListPriorities: number[] = [0];

  constructor() {}

  onUpdate() {}
}
