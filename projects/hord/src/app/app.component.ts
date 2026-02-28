import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {

  title = 'HoRDHouse of Red Dragon';

  constructor(private router: Router) {
    if (this.router.url === '/' || this.router.url === '') {
      this.router.navigate(['/landing'], { replaceUrl: true });
    }
  }

}
