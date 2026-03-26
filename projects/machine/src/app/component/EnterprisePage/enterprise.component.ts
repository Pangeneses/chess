import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { AddressComponent } from '@geia/component/visualComponents/addressComponent/address.component';
import { PostalCodeComponent } from '@geia/component/visualComponents/postalCodeComponent/postal.code.component';
import { PhoneNumberComponent } from '@geia/component/visualComponents/phoneNumberComponent/phone.number.component';
import { EmailComponent } from '@geia/component/visualComponents/emailComponent/email.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

import { EnterpriseService } from '@geia/service/pageServices/enterpriseService/enterprise.service';

@Component({
  selector: 'app-component-enterprise',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MMMComponent,
    UuidComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    AddressComponent,
    PostalCodeComponent,
    PhoneNumberComponent,
    EmailComponent,
    TextComponent,
  ],
  templateUrl: './enterprise.component.html',
  styleUrls: ['./enterprise.component.scss'],
})
export class EnterprisePageComponent {
  form: FormGroup;

  constructor(
    private enterpriseService: EnterpriseService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.form = enterpriseService.formBuilder();
  }

  onUpdate() {}
}
