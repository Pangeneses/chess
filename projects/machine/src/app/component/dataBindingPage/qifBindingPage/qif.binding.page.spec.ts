import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QIFBindingPage } from './qif.binding.page';

describe('QIFBindingPage', () => {
  let component: QIFBindingPage;
  let fixture: ComponentFixture<QIFBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QIFBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(QIFBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
