import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Root component of the SPA. It has no template logic of its own — every real
// screen (login, unauthorized, and the whole authenticated shell) is a routed,
// lazy-loaded component defined in app.routes.ts and rendered through <router-outlet>.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {}
