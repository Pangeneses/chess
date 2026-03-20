import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";

import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';


@Component({
  selector: 'app-component-machine',
  imports: [CommonModule, GradientPathComponent],
  templateUrl: './machine.component.html',
  styleUrls: ['./machine.component.scss'],
})
export class MachineComponent {


  constructor() {

  }




}