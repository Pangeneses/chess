import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StylingPage } from './styling.page';

describe('StylingPage', () => {
  let Page: StylingPage;
  let fixture: ComponentFixture<StylingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StylingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(StylingPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
