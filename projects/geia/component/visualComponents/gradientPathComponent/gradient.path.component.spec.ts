import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GradientPathComponent } from './gradient.path.component';

describe('gradientPathComponent component', () => {
  let component: GradientPathComponent;
  let fixture: ComponentFixture<GradientPathComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GradientPathComponent ]
    }).compileComponents();

    fixture = TestBed.createComponent(GradientPathComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
