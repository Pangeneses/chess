import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XBindingComponent } from './x.binding.component';

describe('XBindingComponent', () => {
  let component: XBindingComponent;
  let fixture: ComponentFixture<XBindingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XBindingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(XBindingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
