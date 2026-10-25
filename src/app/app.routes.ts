import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { CatalogComponent } from './pages/catalog/catalog';
import { ProductDetailComponent } from './pages/product-detail/product-detail';
import { CartComponent } from './pages/cart/cart';
import { CheckoutComponent } from './pages/checkout/checkout';
import { AdminPedidosComponent } from './pages/admin-pedidos/admin-pedidos';
import { LoginAdminComponent } from './pages/login-admin/login-admin';
import { adminGuard } from './core/guards/admin.guards';
import { ProbadorVirtualComponent } from './pages/probador-virtual/probador-virtual';

export const routes: Routes = [
        { path: '', component: HomeComponent},
        { path: 'catalog', component: CatalogComponent},
        { path: 'product/:id', component: ProductDetailComponent},
        { path: 'cart', component: CartComponent},
        { path: 'checkout', component: CheckoutComponent},
        { path: 'admin-pedidos', component: AdminPedidosComponent, canActivate: [adminGuard]},
        { path: 'login-admin', component: LoginAdminComponent},
        { path: 'probador-virtual', component: ProbadorVirtualComponent}
];
