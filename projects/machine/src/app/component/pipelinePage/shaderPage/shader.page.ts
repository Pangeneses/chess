import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-shader',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    BlockComponent,
    ListComponent,
    LabelComponent,
    IndexerComponent,
    NumericComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './shader.page.html',
  styleUrls: ['./shader.page.scss'],
})
export class ShaderPage {
  form: FormGroup = new FormGroup({});

  stageType: string[] = ['vertex', 'fragment', 'compute', 'mesh', 'task', 'raygen', 'miss', 'closesthit', 'anyhit', 'intersection', 'callable'];

  sourceType: string[] = ['hlsl', 'glsl', 'wgsl'];

  specializationCount: number[] = [0];

  constructor() {}

  onUpdate() {}
}
