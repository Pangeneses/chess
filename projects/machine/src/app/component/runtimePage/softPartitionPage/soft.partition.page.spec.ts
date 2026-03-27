import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftPartitionPage } from './soft.partition.page';

describe('SoftPartitionPage', () => {
  let Page: SoftPartitionPage;
  let fixture: ComponentFixture<SoftPartitionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoftPartitionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SoftPartitionPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
