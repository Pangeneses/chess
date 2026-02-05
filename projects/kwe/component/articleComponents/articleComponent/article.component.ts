import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ArticleService } from '../../../service/articleService/article.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-component-article',
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterLink, RouterLinkActive],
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
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const articleID = params['id'];

      if (articleID) {
        this.loadArticle(articleID);
      } else {
        this.error = 'No Article ID provided.';
        this.loading = false;
      }
          
      this.cdr.detectChanges();
    });
  }

  loadArticle(articleID: string) {
    this.loading = true;

    this.articleService.getArticleByID(articleID).subscribe({
      next: (articleData) => {
        if (articleData) {
          this.CurrentArticle = articleData;
          console.log('ArticleDate:', this.CurrentArticle._doc.ArticleDate);
        } else {
          this.error = 'Article not found.';
          console.log(this.CurrentArticle);
        }
        this.loading = false;
          console.log(this.CurrentArticle);
      },
      error: (error) => {
        this.error = 'Error fetching article: ' + (error.message || error);
        this.loading = false;
      },
      complete: () => {
        console.log('Article fetch complete');
      },
    });
  }
}
