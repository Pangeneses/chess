import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-device',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './device.page.html',
  styleUrls: ['./device.page.scss'],
})
export class DevicePage {
  form = new FormGroup({});

  memoryTypeCount = 0;

  memoryHeapCount = 0;

  constructor() {}

  onUpdate() {}
}
