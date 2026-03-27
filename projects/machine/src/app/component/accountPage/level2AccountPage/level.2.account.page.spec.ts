import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level2AccountPage } from './level.2.account.page';

describe('Level2AccountPage', () => {
  let Page: Level2AccountPage;
  let fixture: ComponentFixture<Level2AccountPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level2AccountPage],
    }).compileComponents();

    fixture = TestBed.createComponent(Level2AccountPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
