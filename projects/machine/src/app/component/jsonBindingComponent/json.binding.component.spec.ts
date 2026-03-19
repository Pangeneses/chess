import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JSONBindingComponent } from './json.binding.component';

describe('JSONBindingComponent', () => {
  let component: JSONBindingComponent;
  let fixture: ComponentFixture<JSONBindingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JSONBindingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JSONBindingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
