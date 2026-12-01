import { Component } from '@angular/core';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule, MatToolbarModule, MatTabsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected title = 'Joe-Beyer-Resume';
  constructor(private router: Router) { }

  get selectedTabIndex(): number {
    return this.router.url.startsWith('/contact') ? 1 : 0;
  }

  onTabChange(index: number) {
    if (index === 0) {
      this.router.navigateByUrl('/');
    } else if (index === 1) {
      this.router.navigateByUrl('/contact');
    }
  }
}
