import { RestaurantProvider } from './Context/RestaurantContext';
import { AppRouter } from './routers/AppRouter';

export default function App() {
  return (
    <RestaurantProvider>
      <AppRouter />
    </RestaurantProvider>
  );
}
