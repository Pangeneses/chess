import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XMLBindingPage } from './xml.binding.page';

describe('XMLBindingPage', () => {
  let component: XMLBindingPage;
  let fixture: ComponentFixture<XMLBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XMLBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(XMLBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});