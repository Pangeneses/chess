import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level1AccountComponent } from './level.1.account.component';

describe('Level1AccountComponent', () => {
  let component: Level1AccountComponent;
  let fixture: ComponentFixture<Level1AccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level1AccountComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level1AccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
