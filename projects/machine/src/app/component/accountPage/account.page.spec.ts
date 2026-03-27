import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountPage } from './account.page';

describe('AccountPage', () => {
  let Page: AccountPage;
  let fixture: ComponentFixture<AccountPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
