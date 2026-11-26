import { AdminPage } from './AdminPages'
import {
  BenefitsPage,
  DashboardPage,
  NotificationsPage,
  PlansPage,
  ProfilePage,
  ReservationsPage,
  ShopPage,
  TicketsPage,
  WalletPage,
} from './ClientPages'
import { HomePage, PublicInfoPage } from './PublicPages'

export function PageRouter(props) {
  if (props.mode === 'admin') return <AdminPage {...props} />
  const pages = {
    home: <HomePage navigate={props.navigate} />,
    dashboard: <DashboardPage {...props} />,
    plans: <PlansPage {...props} />,
    shop: <ShopPage {...props} />,
    tickets: <TicketsPage {...props} />,
    reservations: <ReservationsPage {...props} />,
    lodging: <ReservationsPage {...props} />,
    profile: <ProfilePage {...props} />,
    wallet: <WalletPage {...props} />,
    benefits: <BenefitsPage />,
    notifications: <NotificationsPage />,
  }
  return pages[props.page] || <PublicInfoPage page={props.page} navigate={props.navigate} />
}
