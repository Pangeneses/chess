import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../../component/utilityComponents/titleComponent/title.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ArticleService } from '../../../service/articleService/article.service';

import { environment } from '../../../environments/environment';

import { ArticleExtended } from '../../../types/articleTypes/article.types';
import { CategoryEnum, UnspecifiedEnum } from '@kwe/types/enumTypes/enum.types';

@Component({
  selector: 'app-component-article',
  imports: [
    FormsModule,
    CommonModule,
    HeaderComponent,
    TitleComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss'],
})
export class ArticleComponent implements OnInit {
  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentArticle: ArticleExtended = {
    ArticleID: '',
    ArticleUserID: '',
    ArticleUsername: '',
    ArticleTitle: '',
    ArticleBody: '',
    ArticleCategory: {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },
    ArticleHashtags: [],
    ArticleDate: '',
    ArticleJournalDesc: '',
    ArticleJournalBanner: '',
    ArticleVisibility: false,
  };

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
  ) {}

  ngOnInit(): void {
    const navigation = this.router.currentNavigation();
    const stateArticle = navigation?.extras?.state?.['article'] || history.state?.article;

    console.log(stateArticle);

    if (stateArticle) {
      this.CurrentArticle = stateArticle;
      this.loading = false;
      return;
    }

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

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
