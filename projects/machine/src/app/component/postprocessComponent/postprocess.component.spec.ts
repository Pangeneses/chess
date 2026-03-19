import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostProcessComponent } from './post.process.component';

describe('PostProcessComponent', () => {
  let component: PostProcessComponent;
  let fixture: ComponentFixture<PostProcessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostProcessComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PostProcessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
