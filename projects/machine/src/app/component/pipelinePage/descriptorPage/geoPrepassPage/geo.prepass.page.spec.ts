import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeoPrepassPage } from './geo.prepass.page';

describe('GeoPrepassPage', () => {
  let Page: GeoPrepassPage;
  let fixture: ComponentFixture<GeoPrepassPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeoPrepassPage],
    }).compileComponents();

    fixture = TestBed.createComponent(GeoPrepassPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
