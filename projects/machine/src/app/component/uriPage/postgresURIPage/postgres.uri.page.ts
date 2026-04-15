import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IpvComponent } from '@geia/component/visualComponents/ipvComponent/ipv.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { PasswordComponent } from '@geia/component/visualComponents/passwordComponent/password.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-postgres-uri',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, IpvComponent, NumericComponent, DividerComponent, BlockComponent, PasswordComponent, TextComponent],
  templateUrl: './postgres.uri.page.html',
  styleUrls: ['./postgres.uri.page.scss'],
})
export class PostgresURIPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
