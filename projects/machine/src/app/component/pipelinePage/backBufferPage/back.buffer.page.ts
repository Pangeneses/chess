import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { RefIDComponent } from '@geia/component/visualComponents/refidComponent/refid.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-back-buffer',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, RefIDComponent, MMMComponent, DividerComponent, TextComponent],
  templateUrl: './back.buffer.page.html',
  styleUrls: ['./back.buffer.page.scss'],
})
export class BackBufferPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
