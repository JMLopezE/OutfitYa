import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Navbar } from '../../shared/navbar/navbar';
import { ForkOptions } from 'child_process';
import { Footer } from '../../shared/footer/footer';

@Component({
  selector: 'app-products',
  imports: [
    CommonModule,
    RouterLink,
    Navbar,
    Footer
  ],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {}
