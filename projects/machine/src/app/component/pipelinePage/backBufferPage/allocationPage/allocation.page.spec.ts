import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllocationPage } from './allocation.page';

describe('AllocationPage', () => {
  let Page: AllocationPage;
  let fixture: ComponentFixture<AllocationPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllocationPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AllocationPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
