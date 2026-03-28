import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-qif-binding',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './qif.binding.page.html',
  styleUrls: ['./qif.binding.page.scss'],
})
export class QIFBindingPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}