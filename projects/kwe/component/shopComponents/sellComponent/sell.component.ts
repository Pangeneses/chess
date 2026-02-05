import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ShopService } from '../../../service/shopService/shop.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-sell',
  imports: [
    CommonModule, 
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './sell.component.html',
  styleUrls: ['./sell.component.scss'],
})
export class SellComponent implements OnInit {

  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentShop: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private shopService: ShopService,
  ) { }

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {

      const shopID = params['id'];

      if (shopID) {

        this.loadShop(shopID);

      } else {

        this.error = 'No Shop ID provided.';

        this.loading = false;

      }

    });

  }

  loadShop(shopID: string) {

    this.loading = true;

    const shopData = this.shopService.getShopByID(shopID);

    if (!shopData) {

      this.error = 'Shop not found.';

      this.loading = false;

      return;

    }

    this.CurrentShop = shopData;
    this.loading = false;

  }

}
