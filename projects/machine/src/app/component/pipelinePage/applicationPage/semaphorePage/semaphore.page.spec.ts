import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SemaphorePage } from './semaphore.page';

describe('SemaphorePage', () => {
  let Page: SemaphorePage;
  let fixture: ComponentFixture<SemaphorePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SemaphorePage],
    }).compileComponents();

    fixture = TestBed.createComponent(SemaphorePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
