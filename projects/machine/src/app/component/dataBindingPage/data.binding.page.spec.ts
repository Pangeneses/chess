import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataBindingPage } from './data.binding.page';

describe('DataBindingPage', () => {
  let Page: DataBindingPage;
  let fixture: ComponentFixture<DataBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(DataBindingPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});