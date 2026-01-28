import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../component/headerComponent/header.component';
import { FooterComponent } from '../../component/footerComponent/footer.component';

import { ArticleService } from '../../services/articleService/article.service';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-areader',
  imports: [
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './areader.component.html',
  styleUrls: ['./areader.component.scss'],
})
export class AReaderComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.cerberus.public;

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

    this.CurrentArticle = articleData;
    this.loading = false;

  }

}
