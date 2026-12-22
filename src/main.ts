import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// The application entry point. This file is extremely thin and only bootstraps
// the root AppComponent with the eager providers and routes defined in app.config.
// All feature modules (users, bookings, payments, chat, etc.) are lazy-loaded:
// each feature registers its own NgRx state/effects inside its own routes file
// (e.g. users.routes.ts) so its logic only loads when that route is visited.
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
