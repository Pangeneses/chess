import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-stage',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './stage.page.html',
  styleUrls: ['./stage.page.scss'],
})
export class StagePage {
  form = new FormGroup({});

  stageType: string[] = [
      "DepthPrepass",
      "Shadow",
      "GBuffer",
      "Lighting",
      "RayTracing",
      "Volumetric",
      "Skinning",
      "PostProcessing",
      "Composition",
      "XR",
      "Debug",
      "Custom",
    ]

  constructor() {}

  onUpdate() {}
}
