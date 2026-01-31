import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VIndexComponent } from './vindex.component';

describe('VIndexComponent', () => {
  let component: VIndexComponent;
  let fixture: ComponentFixture<VIndexComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VIndexComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VIndexComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
