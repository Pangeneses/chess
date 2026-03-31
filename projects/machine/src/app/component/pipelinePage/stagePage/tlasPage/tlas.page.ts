import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component'
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-tlas',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BooleanComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './tlas.page.html',
  styleUrls: ['./tlas.page.scss'],
})
export class TLASPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
