import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { UserIDComponent } from '@geia/component/visualComponents/userIDComponent/user.id.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { PasswordComponent } from '@geia/component/visualComponents/passwordComponent/password.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-component-postgres-uri',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    UserIDComponent,
    NumericComponent,
    MMMComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    PasswordComponent,
    TextComponent,
  ],
  templateUrl: './postgres.uri.component.html',
  styleUrls: ['./postgres.uri.component.scss'],
})
export class PostgresURIPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}