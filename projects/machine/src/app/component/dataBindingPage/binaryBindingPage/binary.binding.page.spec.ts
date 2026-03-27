import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BinaryBindingPage } from './binary.binding.page';

describe('BinaryBindingPage', () => {
  let component: BinaryBindingPage;
  let fixture: ComponentFixture<BinaryBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BinaryBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BinaryBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});