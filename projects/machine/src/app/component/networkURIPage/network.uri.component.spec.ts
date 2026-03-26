import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkURIPageComponent } from './network.uri.component';

describe('NetworkURIPageComponent', () => {
  let component: NetworkURIPageComponent;
  let fixture: ComponentFixture<NetworkURIPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkURIPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkURIPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
