import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-descriptor',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    IndexerComponent,
    ListComponent,
    NumericComponent,
    BlockComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './descriptor.page.html',
  styleUrls: ['./descriptor.page.scss'],
})
export class DescriptorPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
