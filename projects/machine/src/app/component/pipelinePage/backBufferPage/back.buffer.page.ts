import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

@Component({
  selector: 'app-page-back-buffer',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    MMMComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './back.buffer.page.html',
  styleUrls: ['./back.buffer.page.scss'],
})
export class BackBufferPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
