import { useCallback, useEffect, useState } from 'react';
import type { AdminOverviewStats } from '../../backend/api/models';
import type {
  CourierRecord,
  OrderRecord,
  UserAccount,
} from '../../backend/core/types';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { CouriersManager } from '../components/admin/CouriersManager';
import { OrdersManager } from '../components/admin/OrdersManager';
import { OverviewTab } from '../components/admin/OverviewTab';
import { ProductsManager } from '../components/admin/ProductsManager';
import { SiteSettingsManager } from '../components/admin/SiteSettingsManager';
import { UsersManager } from '../components/admin/UsersManager';
import { useRestaurant } from '../Context/RestaurantContext';
import { AdminLayout, type AdminTabKey } from '../Layouts/AdminLayout';
import { apiService } from '../services/api';

interface AdminPageProps {
  standaloneAdminPort: boolean;
  onNavigate?: (path: string) => void;
}

export function AdminPage({
  standaloneAdminPort,
  onNavigate,
}: AdminPageProps) {
  const {
    products,
    settings,
    adminToken,
    setAdminToken,
    refreshPublicData,
    lastSyncTick,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [couriers, setCouriers] = useState<CourierRecord[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!adminToken) return;
    try {
      const [nextStats, nextOrders, nextCouriers, nextUsers] =
        await Promise.all([
          apiService.getOverview(adminToken),
          apiService.getOrders(adminToken),
          apiService.getCouriers(adminToken),
          apiService.getUsers(adminToken),
        ]);
      setStats(nextStats);
      setOrders(nextOrders);
      setCouriers(nextCouriers);
      setUsers(nextUsers);
      setLoadError(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to load admin data.';
      if (msg.toLowerCase().includes('authentication')) {
        setAdminToken(null);
      } else {
        setLoadError(msg);
      }
    }
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData, lastSyncTick]);

  const handleFullRefresh = useCallback(async () => {
    await Promise.all([refreshPublicData(), loadAdminData()]);
  }, [refreshPublicData, loadAdminData]);

  if (!adminToken) {
    return (
      <AdminAuthGate
        standaloneAdminPort={standaloneAdminPort}
        onAuthenticated={(token) => setAdminToken(token)}
        onBackToStorefront={
          onNavigate ? () => onNavigate('/') : undefined
        }
      />
    );
  }

  return (
    <AdminLayout
      brandName={settings?.brandName || 'Ember & Table'}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={() => setAdminToken(null)}
      onGoToStorefront={onNavigate ? () => onNavigate('/') : undefined}
      standaloneAdminPort={standaloneAdminPort}
    >
      {loadError && (
        <p
          role="alert"
          className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {loadError}
        </p>
      )}

      {activeTab === 'overview' && (
        <OverviewTab
          stats={stats}
          orders={orders}
          products={products}
          onSwitchTab={setActiveTab}
        />
      )}

      {activeTab === 'products' && (
        <ProductsManager
          products={products}
          token={adminToken}
          onChanged={handleFullRefresh}
        />
      )}

      {activeTab === 'orders' && (
        <OrdersManager
          orders={orders}
          couriers={couriers}
          token={adminToken}
          onChanged={handleFullRefresh}
        />
      )}

      {activeTab === 'couriers' && (
        <CouriersManager
          couriers={couriers}
          token={adminToken}
          onChanged={handleFullRefresh}
        />
      )}

      {activeTab === 'users' && (
        <UsersManager
          users={users}
          token={adminToken}
          onChanged={handleFullRefresh}
        />
      )}

      {activeTab === 'settings' && (
        <SiteSettingsManager
          settings={settings}
          token={adminToken}
          onChanged={handleFullRefresh}
        />
      )}
    </AdminLayout>
  );
}
