import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MongoBindingPage } from './mongo.binding.page';

describe('MongoBindingPage', () => {
  let component: MongoBindingPage;
  let fixture: ComponentFixture<MongoBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MongoBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MongoBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
