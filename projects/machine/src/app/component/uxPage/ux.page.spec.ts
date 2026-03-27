import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UXPage } from './ux.page';

describe('UXPage', () => {
  let Page: UXPage;
  let fixture: ComponentFixture<UXPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UXPage],
    }).compileComponents();

    fixture = TestBed.createComponent(UXPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});