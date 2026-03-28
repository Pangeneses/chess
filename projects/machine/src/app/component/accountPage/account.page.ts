import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-account',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IndexerComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './account.page.html',
  styleUrls: ['./account.page.scss'],
})
export class AccountPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
