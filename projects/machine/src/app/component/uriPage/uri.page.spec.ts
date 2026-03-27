import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UriPage } from './uri.page';

describe('UriPage', () => {
  let Page: UriPage;
  let fixture: ComponentFixture<UriPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UriPage],
    }).compileComponents();

    fixture = TestBed.createComponent(UriPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
