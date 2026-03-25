import { Component, Input } from '@angular/core';

export type Color = [number, number, number, number];

@Component({
  selector: 'app-component-divider',
  template: `
    <div style="height:1rem; padding:0 {{ pad }}rem 0 {{ pad }}rem; display:flex; flex-direction:column; align-items:center;">
      <div style="height:0.5rem; width:100%; border-bottom:{{ thickness }}px solid rgba({{ color[0] }},{{ color[1] }},{{ color[2] }},{{ color[3] }});"></div>
      <div style="height:0.5rem; width:100%;"></div>
    </div>
  `,
})
export class DividerComponent {
  @Input() color: Color = [0, 0, 0, 0];
  @Input() pad: number = 0;
  @Input() thickness: number = 1;
}
