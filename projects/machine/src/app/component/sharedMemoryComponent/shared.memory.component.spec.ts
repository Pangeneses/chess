import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedMemoryComponent } from './shared.memory.component';

describe('SharedMemoryComponent', () => {
  let component: SharedMemoryComponent;
  let fixture: ComponentFixture<SharedMemoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedMemoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedMemoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
