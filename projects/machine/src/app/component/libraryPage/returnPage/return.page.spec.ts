import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReturnPage } from './return.page';

describe('ReturnPage', () => {
  let Page: ReturnPage;
  let fixture: ComponentFixture<ReturnPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReturnPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ReturnPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});