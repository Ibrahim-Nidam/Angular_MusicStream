import { Routes } from '@angular/router';
import { TrackListComponent } from './features/library/components/track-list/track-list.component';

export const routes: Routes = [
    {
        path: '',
        component: TrackListComponent
    },
    {
        path: 'add',
        loadComponent: () => import('./features/track/components/track-form/track-form.component').then(m => m.TrackFormComponent)
    },
    {
        path: ':id/edit',
        loadComponent: () => import('./features/track/components/track-form/track-form.component').then(m => m.TrackFormComponent)
    }
];
