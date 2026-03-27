import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level1AccountPage } from './level.1.account.page';

describe('Level1AccountPage', () => {
  let Page: Level1AccountPage;
  let fixture: ComponentFixture<Level1AccountPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level1AccountPage],
    }).compileComponents();

    fixture = TestBed.createComponent(Level1AccountPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
