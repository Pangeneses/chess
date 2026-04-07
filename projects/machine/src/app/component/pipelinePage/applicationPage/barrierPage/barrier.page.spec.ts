import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarrierPage } from './barrier.page';

describe('BarrierPage', () => {
  let Page: BarrierPage;
  let fixture: ComponentFixture<BarrierPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarrierPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BarrierPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
