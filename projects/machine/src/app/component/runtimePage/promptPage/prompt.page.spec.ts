import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromptPage } from './prompt.page';

describe('PromptPage', () => {
  let Page: PromptPage;
  let fixture: ComponentFixture<PromptPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PromptPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PromptPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
