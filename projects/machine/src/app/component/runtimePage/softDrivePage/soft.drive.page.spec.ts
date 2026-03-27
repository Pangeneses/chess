import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftDrivePage } from './soft.drive.page';

describe('SoftDrivePage', () => {
  let Page: SoftDrivePage;
  let fixture: ComponentFixture<SoftDrivePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoftDrivePage],
    }).compileComponents();

    fixture = TestBed.createComponent(SoftDrivePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
