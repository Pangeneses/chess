import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IOPage } from './io.page';

describe('IOPage', () => {
  let Page: IOPage;
  let fixture: ComponentFixture<IOPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IOPage],
    }).compileComponents();

    fixture = TestBed.createComponent(IOPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});