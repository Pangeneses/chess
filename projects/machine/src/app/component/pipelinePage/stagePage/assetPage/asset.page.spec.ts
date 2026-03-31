import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetPage } from './asset.page';

describe('AssetPage', () => {
  let Page: AssetPage;
  let fixture: ComponentFixture<AssetPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AssetPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
