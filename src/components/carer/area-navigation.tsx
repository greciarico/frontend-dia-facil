import { router, usePathname } from 'expo-router';
import { View } from 'react-native';
import { carerDestinations } from '@/constants/carer-navigation';
import { useSession } from '@/context/session';
import { useCarerPush } from '@/context/carer-push';
import { sizes } from '@/theme/tokens';
import { isProfilesDestination } from '@/utils/profile-navigation';
import { BottomNavigation } from '@/components/bottom-navigation';
import { AccountAvatar } from './account-avatar';
import { AreaIcon } from './area-icon';

export function AreaNavigation() {
  const pathname = usePathname();
  const { caregiver } = useSession();
  const unreadCount = useCarerPush().unreadCount;
  const supportSelected = pathname === '/apoyo-cuidador' || pathname === '/guias-rapidas' || pathname === '/comprender-mejor'
    || pathname === '/consejos-y-recomendaciones';
  return <BottomNavigation items={carerDestinations.map(item => ({
    id: item.id, label: item.label, badge: item.id === 'notifications' ? unreadCount : undefined,
    selected: item.href === pathname || item.id === 'profiles' && isProfilesDestination(pathname)
      || item.id === 'account' && pathname.startsWith('/mi-perfil/')
      || item.id === 'support' && supportSelected,
    onPress: item.href ? () => { if (item.href && item.href !== pathname) router.dismissTo(item.href); } : undefined,
    icon: color => item.icon === 'account' ? <View importantForAccessibility="no-hide-descendants"><AccountAvatar
      name={caregiver?.nombre || ''} avatarId={caregiver?.avatarId || null} photoPath={caregiver?.tieneFoto ? `/api/auth/cuidadores/foto?revision=${caregiver.revision ?? 1}` : undefined} size={sizes.icon} compactInitial /></View>
      : <AreaIcon name={item.icon} color={color} />,
  }))} />;
}
