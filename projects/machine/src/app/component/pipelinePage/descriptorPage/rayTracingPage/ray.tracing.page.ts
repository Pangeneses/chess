import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-ray-tracing',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './ray.tracing.page.html',
  styleUrls: ['./ray.tracing.page.scss'],
})
export class RayTracingPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
