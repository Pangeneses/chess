import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { AddressComponent } from '@geia/component/visualComponents/addressComponent/address.component';
import { PostalCodeComponent } from '@geia/component/visualComponents/postalCodeComponent/postal.code.component';
import { PhoneNumberComponent } from '@geia/component/visualComponents/phoneNumberComponent/phone.number.component';
import { EmailComponent } from '@geia/component/visualComponents/emailComponent/email.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-component-context.menu',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    MMMComponent,
    IndexerComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    AddressComponent,
    PostalCodeComponent,
    PhoneNumberComponent,
    EmailComponent,
    TextComponent,
  ],
  templateUrl: './context.menu.page.html',
  styleUrls: ['./context.menu.page.scss'],
})
export class ContextMenuComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
