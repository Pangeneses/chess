import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-surface',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    NumericComponent,
    IndexerComponent,
    LabelComponent,
    BooleanComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './surface.page.html',
  styleUrls: ['./surface.page.scss'],
})
export class SurfacePage {
  form = new FormGroup({});

  presentModes: number[] = [0];

  constructor() {}

  onUpdate() {}
}
