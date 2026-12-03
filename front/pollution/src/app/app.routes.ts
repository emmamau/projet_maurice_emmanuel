import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { PollutionListComponent } from './components/pollution-list/pollution-list.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'pollutions', component: PollutionListComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'pollutions', pathMatch: 'full' },
  { path: '**', redirectTo: 'pollutions' }
];
