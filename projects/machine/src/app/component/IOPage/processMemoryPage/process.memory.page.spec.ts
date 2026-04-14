import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessMemoryPage } from './process.memory.page';

describe('ProcessMemoryPage', () => {
  let component: ProcessMemoryPage;
  let fixture: ComponentFixture<ProcessMemoryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessMemoryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessMemoryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
