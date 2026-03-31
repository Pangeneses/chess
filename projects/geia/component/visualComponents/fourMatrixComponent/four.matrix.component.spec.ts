import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FourMatrixComponent } from './four.matrix.component';

describe('FourMatrixComponent component', () => {
  let component: FourMatrixComponent;
  let fixture: ComponentFixture<FourMatrixComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FourMatrixComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FourMatrixComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
