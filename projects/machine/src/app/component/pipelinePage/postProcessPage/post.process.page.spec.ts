import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostProcessPage } from './post.process.page';

describe('PostProcessPage', () => {
  let component: PostProcessPage;
  let fixture: ComponentFixture<PostProcessPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostProcessPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PostProcessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
