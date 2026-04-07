import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationPage } from './application.page';

describe('ApplicationPage', () => {
  let Page: ApplicationPage;
  let fixture: ComponentFixture<ApplicationPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ApplicationPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
