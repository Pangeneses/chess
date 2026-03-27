import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostgresURIPage } from './postgres.uri.page';

describe('PostgresURIPage', () => {
  let Page: PostgresURIPage;
  let fixture: ComponentFixture<PostgresURIPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostgresURIPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PostgresURIPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
