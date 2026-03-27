import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcceleratorPage } from './accelerator.page';

describe('AcceleratorPage', () => {
  let Page: AcceleratorPage;
  let fixture: ComponentFixture<AcceleratorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcceleratorPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AcceleratorPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});