import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PlayerBarComponent } from './core/components/player-bar/player-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, PlayerBarComponent],
  template: `
    <div class="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black text-white selection:bg-violet-500 selection:text-white">
      <div class="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div class="relative z-10 pb-32">
        <router-outlet></router-outlet>
      </div>
      <app-player-bar></app-player-bar>
    </div>
  `
})
export class AppComponent {
  title = 'music-stream';
}
