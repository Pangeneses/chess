import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessorPage } from './processor.page';

describe('ProcessorPage', () => {
  let component: ProcessorPage;
  let fixture: ComponentFixture<ProcessorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessorPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessorPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
