import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StagePage } from './stage.page';

describe('StagePage', () => {
  let Page: StagePage;
  let fixture: ComponentFixture<StagePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StagePage],
    }).compileComponents();

    fixture = TestBed.createComponent(StagePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
