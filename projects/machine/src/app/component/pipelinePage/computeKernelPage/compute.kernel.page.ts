import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-compute-kernel',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './compute.kernel.page.html',
  styleUrls: ['./compute.kernel.page.scss'],
})
export class ComputeKernelPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}