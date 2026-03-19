import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CObjectComponent } from './c.object.component';

describe('CObjectComponent', () => {
  let component: CObjectComponent;
  let fixture: ComponentFixture<CObjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CObjectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CObjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
