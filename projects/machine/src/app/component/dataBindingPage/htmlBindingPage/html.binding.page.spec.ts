import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HTMLBindingPage } from './html.binding.page';

describe('HTMLBindingPage', () => {
  let component: HTMLBindingPage;
  let fixture: ComponentFixture<HTMLBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HTMLBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(HTMLBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
