import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';

import { HeaderComponent } from '../../component/headerComponent/header.component';
import { FooterComponent } from '../../component/footerComponent/footer.component';

import { Article } from '../../services/articleService/article.service';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-headlines',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './headlines.component.html',
  styleUrl: './headlines.component.scss',
})
export class HeadlinesComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.reds.public;

  @ViewChild('carousel') carousel!: ElementRef;

  featuredArticles: Article[] = [];

  trackHeadlineFN(index: number, article: Article): string {
    return article.ArticleID;
  }

  scrollLeft() {
    this.carousel.nativeElement.scrollBy({
      left: -300,
      behavior: 'smooth',
    });
  }

  scrollRight() {
    this.carousel.nativeElement.scrollBy({ left: 300, behavior: 'smooth' });
  }

  ngOnInit(): void {
    /*
        for(let i = 0; i < this.items.length; i++){
      
          var request = new XMLHttpRequest();
      
          request.open("GET", this.items[i].image, true);
      
          request.send();
    
          if (request.status != 200) {
            //this.items[i].image="../RedDragon.webp"
          }
        }
          */
  }
}
