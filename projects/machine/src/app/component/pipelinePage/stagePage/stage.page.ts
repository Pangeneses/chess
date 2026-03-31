import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-stage',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    ListComponent,
    MMMComponent,
    IndexerComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './stage.page.html',
  styleUrls: ['./stage.page.scss'],
})
export class StagePage {
  form = new FormGroup({});

  stageType: string[] = [
      "Depth Prepass",
      "Shadow",
      "GBuffer",
      "Lighting",
      "Ray Tracing",
      "Volumetric",
      "Skinning",
      "Post Processing",
      "Composition",
      "XR",
      "Debug",
      "Custom",
    ]

  rtType: string[] = [
    "Color", 
    "Depth", 
    "Resolve", 
    "History", 
    "Velocity", 
    "Mask"
  ]

  constructor() {}

  onUpdate() {}
}
