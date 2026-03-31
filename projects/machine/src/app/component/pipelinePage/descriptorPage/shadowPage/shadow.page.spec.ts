import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShadowPage } from './shadow.page';

describe('ShadowPage', () => {
  let Page: ShadowPage;
  let fixture: ComponentFixture<ShadowPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShadowPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ShadowPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
