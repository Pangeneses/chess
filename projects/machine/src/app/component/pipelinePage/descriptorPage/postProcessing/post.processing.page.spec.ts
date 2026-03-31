import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostProcessingPage } from './post.processing.page';

describe('PostProcessingPage', () => {
  let Page: PostProcessingPage;
  let fixture: ComponentFixture<PostProcessingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostProcessingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PostProcessingPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
