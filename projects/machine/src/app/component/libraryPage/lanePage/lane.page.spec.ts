import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanePage } from './lane.page';

describe('LanePage', () => {
  let Page: LanePage;
  let fixture: ComponentFixture<LanePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanePage],
    }).compileComponents();

    fixture = TestBed.createComponent(LanePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});