import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level3AccountPageComponent } from './level.3.account.component';

describe('Level3AccountPageComponent', () => {
  let component: Level3AccountPageComponent;
  let fixture: ComponentFixture<Level3AccountPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level3AccountPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level3AccountPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
