import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { Products } from './pages/products/products';
import { ProductDetail } from './pages/product-detail/product-detail';
import { Navbar } from './shared/navbar/navbar';

export const routes: Routes = [
        {
                path: '',
                component: HomeComponent
        },
        {
                path: 'products',
                component: Products
        },
        {
                path: 'product/id',
                component: ProductDetail
        },
        {
                path: 'product-detail',
                component: ProductDetail
        },
        {
                path: 'navbar',
                component: Navbar
        }
];
