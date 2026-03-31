import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-lighting',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, BlockComponent, DividerComponent, TextComponent],
  templateUrl: './lighting.page.html',
  styleUrls: ['./lighting.page.scss'],
})
export class LightingPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
