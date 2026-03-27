import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level4AccountPage } from './level.4.account.page';

describe('Level4AccountPage', () => {
  let Page: Level4AccountPage;
  let fixture: ComponentFixture<Level4AccountPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level4AccountPage],
    }).compileComponents();

    fixture = TestBed.createComponent(Level4AccountPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
