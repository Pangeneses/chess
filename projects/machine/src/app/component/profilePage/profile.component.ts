import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { AddressComponent } from '@geia/component/visualComponents/addressComponent/address.component';
import { PostalCodeComponent } from '@geia/component/visualComponents/postalCodeComponent/postal.code.component';
import { EmailComponent } from '@geia/component/visualComponents/emailComponent/email.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

import { ProfileService } from '@geia/service/pageServices/profileService/profile.service';

@Component({
  selector: 'app-component-profile',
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
    EmailComponent,
    TextComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent {
  form: FormGroup;

  constructor(private profileService: ProfileService) {
    this.form = profileService.formBuilder();
  }

  onUpdate() {
    
  }
}
