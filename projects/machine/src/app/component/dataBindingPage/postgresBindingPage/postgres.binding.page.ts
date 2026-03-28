import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { PasswordComponent } from '@geia/component/visualComponents/passwordComponent/password.component';

@Component({
  selector: 'app-page-postgres-binding',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    PasswordComponent,
    NumericComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './postgres.binding.page.html',
  styleUrls: ['./postgres.binding.page.scss'],
})
export class PostgresBindingPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}