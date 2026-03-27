import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JSONBindingPage } from './json.binding.page';

describe('JSONBindingPage', () => {
  let component: JSONBindingPage;
  let fixture: ComponentFixture<JSONBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JSONBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(JSONBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
