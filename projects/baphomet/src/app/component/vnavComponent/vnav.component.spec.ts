import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VNavComponent } from './vnav.component';

describe('VNavComponent', () => {
  let component: VNavComponent;
  let fixture: ComponentFixture<VNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VNavComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
