import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-post-processing',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    LabelComponent,
    BooleanComponent,
    NumericComponent,
    BlockComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './post.processing.page.html',
  styleUrls: ['./post.processing.page.scss'],
})
export class PostProcessingPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
