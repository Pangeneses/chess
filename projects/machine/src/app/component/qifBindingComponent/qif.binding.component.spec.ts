import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QIFBindingComponent } from './qif.binding.component';

describe('QIFBindingComponent', () => {
  let component: QIFBindingComponent;
  let fixture: ComponentFixture<QIFBindingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QIFBindingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QIFBindingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
