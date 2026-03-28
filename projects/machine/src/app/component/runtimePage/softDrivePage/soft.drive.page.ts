import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { AddressComponent } from '@geia/component/visualComponents/addressComponent/address.component';
import { PostalCodeComponent } from '@geia/component/visualComponents/postalCodeComponent/postal.code.component';
import { PhoneNumberComponent } from '@geia/component/visualComponents/phoneNumberComponent/phone.number.component';
import { EmailComponent } from '@geia/component/visualComponents/emailComponent/email.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';

@Component({
  selector: 'app-page-soft.drive',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    IndexerComponent,
    NumericComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    AddressComponent,
    PostalCodeComponent,
    PhoneNumberComponent,
    EmailComponent,
    TextComponent,
  ],
  templateUrl: './soft.drive.page.html',
  styleUrls: ['./soft.drive.page.scss'],
})
export class SoftDrivePage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}