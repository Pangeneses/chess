import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreProcessPage } from './pre.process.page';

describe('PreProcessPage', () => {
  let Page: PreProcessPage;
  let fixture: ComponentFixture<PreProcessPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreProcessPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PreProcessPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});