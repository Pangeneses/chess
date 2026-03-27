import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopologyPage } from './topology.page';

describe('TopologyPage', () => {
  let component: TopologyPage;
  let fixture: ComponentFixture<TopologyPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopologyPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TopologyPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
