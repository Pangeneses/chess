import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../headerComponent/header.component';
import { FooterComponent } from '../footerComponent/footer.component';

import { DocumentComponent } from '@kwe/component/documentComponent/document.component'

import { UserService } from '@kwe/service/userService/user.service';
import { ImageService } from '@kwe/service/imageService/image.service';
import { ArticleService, EnumArticleCategory } from '../../services/articleService/article.service';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-anew',
  imports: [
    DocumentComponent,
    CommonModule,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
    FormsModule,
  ],
  templateUrl: './anew.component.html',
  styleUrl: './anew.component.scss',
})
export class ANewComponent implements OnInit {

  readonly IMAGE_REPO = environment.endpoints.cerberus.public;

  CurrentUser: any = null;

  richTextContent: string = '';

  constructor(
    private userService: UserService,
    private imageService: ImageService,
    private router: Router,
    private articleService: ArticleService) {
  }

  ngOnInit(): void {

    this.userService.currentUser$.subscribe((userForm) => {

      if (userForm) {

        this.CurrentUser = userForm.getRawValue();

      }

    });

  }

  pictureFile: File | null = null;
  pictureURL = this.IMAGE_REPO + '/banners/d741b779-9c57-472a-a983-5c1dcaef7426.webp';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  onFileSelectTriggered(): void {

    this.fileInput.nativeElement.click();

  }

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      this.pictureFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => {

        this.pictureURL = reader.result as string;

      };

      reader.readAsDataURL(this.pictureFile);

    }

  }

  EnumArticleCategory = EnumArticleCategory;
  categoryOptions = Object.entries(EnumArticleCategory).map(([key, value]) => ({
    label: value,
    value: key,
  }));
  selectedCategory: keyof typeof EnumArticleCategory = 'Unspecified';

  hashtagInput: string = '';

  catagoryTrackFN(index: number, category: { label: string; value: string }): string {
    return category.value;
  }

  onHashtagInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;

    // Allow only letters, numbers, #, and spaces
    const cleaned = raw.replace(/[^#a-zA-Z0-9 ]/g, '');

    // Normalize spacing and hashtags
    this.hashtagInput = cleaned
      .split(/\s+/)
      .filter(Boolean)
      .map(tag => tag.startsWith('#') ? tag : '#' + tag)
      .join(' ');
  }

  onHashtagKeyDown(event: KeyboardEvent): void {

    if (event.key === 'Backspace') {

      const val = this.hashtagInput;

      const cursor = (event.target as HTMLInputElement).selectionStart ?? val.length;

      if (cursor >= 2 && val[cursor - 2] === ' ' && val[cursor - 1] === '#') {

        event.preventDefault();

        this.hashtagInput = val.slice(0, cursor - 2) + val.slice(cursor);

      }

    }

  }

  parseHashtags(raw: string): string[] {
    if (!raw) return [];

    return raw
      .split(/[\s,]+/)
      .map(tag => tag.trim())
      .filter(tag => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);
  }

  articleTitle: string = '';

  today = new Date();

  submitArticle(): void {

    console.log(this.articleTitle + ' ' + this.richTextContent);

    if (!this.articleTitle || !this.richTextContent) {

      alert('Title and content are required.');

      return;

    }

    if (!this.CurrentUser?.ID) {

      alert('Cannot submit article: missing user ID.');

      return;

    }

    const articleData: any = {
      ArticleUserID: this.CurrentUser.ID,
      ArticleTitle: this.articleTitle,
      ArticleBody: this.richTextContent,
      ArticleCategory: this.selectedCategory as EnumArticleCategory,
      ArticleDate: this.today.toISOString(),
      ArticleHashtags: this.parseHashtags(this.hashtagInput),
    };

    const finalizeAndPost = (imageFilename: string | null) => {

      if (imageFilename) {

        articleData.ArticleImage = imageFilename;

      }

      this.articleService.postArticle(articleData).subscribe({
        next: () => {

          alert('Article uploaded!');

          this.router.navigate(['/aindex']);

        },
        error: (err) => {

          console.error('Upload error', err);

          if (err.error) {

            console.error('Backend error:', err.error);

            if (err.error.details) {

              console.error('Validation details:', err.error.details);

              alert(
                'Validation failed:\n' +
                Object.entries(err.error.details)
                  .map(([field, info]: any) => `${field}: ${info.message || JSON.stringify(info)}`)
                  .join('\n'),
              );
            } else {

              alert('Upload failed: ' + (err.error.error || 'Unknown server error.'));

            }
          } else if (err.message) {

            alert('Upload failed: ' + err.message);

          } else {

            alert('Upload failed: Unknown error');

          }

        },

      });

    };

    if (this.pictureFile) {

      this.imageService.sendImageFileToServer(this.pictureFile).subscribe({
        next: (res: any) => {

          const imageFilename = res?.file?.filename;

          finalizeAndPost(imageFilename);

        },
        error: (err) => {

          console.error('Image upload error:', err);

          alert('Image upload failed.');

        },
      });
    } else {

      finalizeAndPost(null);

    }

  }

}
