import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthPage } from './health.page';

describe('HealthPage', () => {
  let Page: HealthPage;
  let fixture: ComponentFixture<HealthPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthPage],
    }).compileComponents();

    fixture = TestBed.createComponent(HealthPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
