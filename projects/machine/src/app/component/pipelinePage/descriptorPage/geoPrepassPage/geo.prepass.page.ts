import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-geo.prepass',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './geo.prepass.page.html',
  styleUrls: ['./geo.prepass.page.scss'],
})
export class GeoPrepassPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
