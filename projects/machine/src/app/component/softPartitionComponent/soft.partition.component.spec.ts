import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftPartitionComponent } from './soft.partition.component';

describe('SoftPartitionComponent', () => {
  let component: SoftPartitionComponent;
  let fixture: ComponentFixture<SoftPartitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoftPartitionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SoftPartitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
