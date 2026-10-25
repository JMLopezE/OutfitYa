
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header';
import { ClaraComponent } from './shared/components/clara/clara';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, ClaraComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}

