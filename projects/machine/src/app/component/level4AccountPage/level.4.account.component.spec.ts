import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level4AccountPageComponent } from './level.4.account.component';

describe('Level4AccountPageComponent', () => {
  let component: Level4AccountPageComponent;
  let fixture: ComponentFixture<Level4AccountPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level4AccountPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level4AccountPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
