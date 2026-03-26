import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserIDComponent } from './user.id.component';

describe('UserIDComponent', () => {
  let component: UserIDComponent;
  let fixture: ComponentFixture<UserIDComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserIDComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserIDComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});