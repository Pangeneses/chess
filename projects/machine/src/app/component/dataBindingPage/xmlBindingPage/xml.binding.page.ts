import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';

@Component({
  selector: 'app-page-xml-binding',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './xml.binding.page.html',
  styleUrls: ['./xml.binding.page.scss'],
})
export class XMLBindingPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}