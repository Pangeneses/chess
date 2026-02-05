import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ArticleService } from '../../../service/articleService/article.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-article',
  imports: [
    CommonModule, 
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss'],
})
export class ArticleComponent implements OnInit {

  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentArticle: any | null = null;
  AuthorPublic: any | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private articleService: ArticleService,
  ) { }

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {

      const articleID = params['id'];

      if (articleID) {

        this.loadArticle(articleID);

      } else {

        this.error = 'No Article ID provided.';

        this.loading = false;

      }

    });

  }

  loadArticle(articleID: string) {

    this.loading = true;

    const articleData = this.articleService.getArticleByID(articleID);

    if (!articleData) {

      this.error = 'Article not found.';

      this.loading = false;

      return;

    }

    console.log(articleData);

    this.CurrentArticle = articleData;
    this.loading = false;

  }

}
