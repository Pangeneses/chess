import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { FourMatrixComponent } from '@geia/component/visualComponents/fourMatrixComponent/four.matrix.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-tlas',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    BooleanComponent,
    NumericComponent,
    FourMatrixComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './tlas.page.html',
  styleUrls: ['./tlas.page.scss'],
})
export class TLASPage {
  form = new FormGroup({});

  transformMatrix: string[] = Array(16).fill('0');

  constructor() {}

  onUpdate() {}
}
