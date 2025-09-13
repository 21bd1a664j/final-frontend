import { Routes } from '@angular/router';
import { RegistrationComponent } from './registration/registration.component';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { ErrorComponent } from './error/error.component';
import { BusComponent } from './bus/bus.component';
import { TripComponent } from './trip/trip.component';
import { TripMasterComponent } from './trip-master/trip-master.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { authGuard } from './services/auth.guard';
import { UsersComponent } from './users/users.component';
import { adminGuard } from './services/admin.guard';
export const routes: Routes = [
    {path: '',redirectTo: '/home',pathMatch: 'full'},
    {path:"home",component:HomeComponent},
    {path:"home/register",component:RegistrationComponent},
    {path:"home/login",component:LoginComponent},
    {path:"register",component:RegistrationComponent},
    {path:"login",component:LoginComponent},
    // {path:"error",component:ErrorComponent},
    {path: "buses",canActivate:[authGuard],component:BusComponent},
    {path: "trips",canActivate:[authGuard],component:TripComponent},
    {path:"trip-masters",canActivate:[authGuard],component:TripMasterComponent},
    {path: 'dashboard',canActivate:[authGuard,adminGuard],component:DashboardComponent},
    {path: 'users',canActivate:[authGuard,adminGuard],component:UsersComponent},
    { path: '**', component: ErrorComponent }
];
