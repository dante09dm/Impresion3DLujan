import { Footer, Navigation } from '@/components/common';
import * as ROUTES from '@/constants/routes';
import { createBrowserHistory } from 'history';
import React from 'react';
import { Route, Router, Switch } from 'react-router-dom';
import * as view from '@/views';
import AdminRoute from './AdminRoute';
import ClientRoute from './ClientRoute';
import PublicRoute from './PublicRoute';

export const history = createBrowserHistory();

const AppRouter = () => (
  <Router history={history}>
    <>
      <Navigation />
      <Switch>
        <Route
          component={view.Search}
          exact
          path={ROUTES.SEARCH}
        />
        <Route
          component={view.Home}
          exact
          path={ROUTES.HOME}
        />
        <Route
          component={view.Shop}
          exact
          path={ROUTES.SHOP}
        />
        <Route
          component={view.FeaturedProducts}
          exact
          path={ROUTES.FEATURED_PRODUCTS}
        />
        <Route
          component={view.RecommendedProducts}
          exact
          path={ROUTES.RECOMMENDED_PRODUCTS}
        />
        <PublicRoute
          component={view.SignUp}
          path={ROUTES.SIGNUP}
        />
        <PublicRoute
          component={view.SignIn}
          exact
          path={ROUTES.SIGNIN}
        />
        <PublicRoute
          component={view.ForgotPassword}
          path={ROUTES.FORGOT_PASSWORD}
        />
        <Route
          component={view.ViewProduct}
          path={ROUTES.VIEW_PRODUCT}
        />
        <ClientRoute
          component={view.UserAccount}
          exact
          path={ROUTES.ACCOUNT}
        />
        <ClientRoute
          component={view.EditAccount}
          exact
          path={ROUTES.ACCOUNT_EDIT}
        />

        {/* ──────────────────────────────────────────────────────────────
            Checkout con Mercado Pago desactivado.
            El flujo actual es "Pedir por WhatsApp" desde ViewProduct.
            Si en el futuro se reactiva la compra online, descomentar:
        <ClientRoute component={view.CheckOutStep1} path={ROUTES.CHECKOUT_STEP_1} allowUnauthenticated />
        <ClientRoute component={view.CheckOutStep2} path={ROUTES.CHECKOUT_STEP_2} allowUnauthenticated />
        <ClientRoute component={view.CheckOutStep3} path={ROUTES.CHECKOUT_STEP_3} allowUnauthenticated />
        <Route component={view.CheckoutSuccess} path={ROUTES.CHECKOUT_SUCCESS} />
        <Route component={view.CheckoutFailure} path={ROUTES.CHECKOUT_FAILURE} />
        <Route component={view.CheckoutPending} path={ROUTES.CHECKOUT_PENDING} />
        ────────────────────────────────────────────────────────────── */}

        <AdminRoute
          component={view.Dashboard}
          exact
          path={ROUTES.ADMIN_DASHBOARD}
        />
        <AdminRoute
          component={view.Products}
          path={ROUTES.ADMIN_PRODUCTS}
        />
        <AdminRoute
          component={view.AddProduct}
          path={ROUTES.ADD_PRODUCT}
        />
        <AdminRoute
          component={view.EditProduct}
          path={`${ROUTES.EDIT_PRODUCT}/:id`}
        />
        <AdminRoute
          component={view.BannerSettings}
          exact
          path={ROUTES.ADMIN_BANNER}
        />

        <PublicRoute component={view.PageNotFound} />
      </Switch>
      <Footer />
    </>
  </Router>
);

export default AppRouter;
