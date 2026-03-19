import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XMLBindingComponent } from './xml.binding.component';

describe('XMLBindingComponent', () => {
  let component: XMLBindingComponent;
  let fixture: ComponentFixture<XMLBindingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XMLBindingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(XMLBindingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
