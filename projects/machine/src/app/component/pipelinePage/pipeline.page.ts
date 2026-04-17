import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { RefIDComponent } from '@geia/component/visualComponents/refidComponent/refid.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-pipeline',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    RefIDComponent,
    MMMComponent,
    IndexerComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './pipeline.page.html',
  styleUrls: ['./pipeline.page.scss'],
})
export class PipelinePage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
