import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitmapPage } from './bitmap.page';

describe('BitmapPage', () => {
  let Page: BitmapPage;
  let fixture: ComponentFixture<BitmapPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitmapPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BitmapPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});