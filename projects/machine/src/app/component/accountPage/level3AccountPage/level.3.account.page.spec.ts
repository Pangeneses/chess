import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level3AccountPage } from './level.3.account.page';

describe('Level3AccountPage', () => {
  let Page: Level3AccountPage;
  let fixture: ComponentFixture<Level3AccountPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level3AccountPage],
    }).compileComponents();

    fixture = TestBed.createComponent(Level3AccountPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
