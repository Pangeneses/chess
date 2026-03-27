import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatsPage } from './stats.page';

describe('StatsPage', () => {
  let Page: StatsPage;
  let fixture: ComponentFixture<StatsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatsPage],
    }).compileComponents();

    fixture = TestBed.createComponent(StatsPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
