import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BLASPage } from './blas.page';

describe('BLASPage', () => {
  let Page: BLASPage;
  let fixture: ComponentFixture<BLASPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BLASPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BLASPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
