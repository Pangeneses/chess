import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-binary-binding',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './binary.binding.page.html',
  styleUrls: ['./binary.binding.page.scss'],
})
export class BinaryBindingPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}