import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XRPage } from './xr.page';

describe('XRPage', () => {
  let Page: XRPage;
  let fixture: ComponentFixture<XRPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XRPage],
    }).compileComponents();

    fixture = TestBed.createComponent(XRPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
