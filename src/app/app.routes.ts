import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';

export const routes: Routes = [
  { path: '', component: UserDashboardComponent },
  { path: '**', redirectTo: '' },
];
