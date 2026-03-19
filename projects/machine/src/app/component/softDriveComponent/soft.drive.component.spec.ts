import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftDriveComponent } from './soft.drive.component';

describe('SoftDriveComponent', () => {
  let component: SoftDriveComponent;
  let fixture: ComponentFixture<SoftDriveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoftDriveComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SoftDriveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
