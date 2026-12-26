import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants';
import { useHasUnreadChats } from '@/hooks/useChat';

export default function TabLayout() {
  const hasUnreadChats = useHasUnreadChats();
  return Platform.OS === 'ios' ? (
    <IosTabs hasUnreadChats={hasUnreadChats} />
  ) : (
    <AndroidTabs hasUnreadChats={hasUnreadChats} />
  );
}

// the system's own bar: liquid glass from ios 26, a blur before it. no background color, which would cover the glass
function IosTabs({ hasUnreadChats }: { hasUnreadChats: boolean }) {
  return (
    <NativeTabs
      tintColor={colors.LINK}
      badgeBackgroundColor={colors.DANGER}
      minimizeBehavior="onScrollDown"
      unstable_nativeProps={{ colorScheme: 'dark' }}
    >
      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'safari', selected: 'safari.fill' }}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="chats">
        <NativeTabs.Trigger.Label>Chats</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'bubble.left', selected: 'bubble.left.fill' }}
        />
        {/* a dot, no count */}
        <NativeTabs.Trigger.Badge hidden={!hasUnreadChats} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="invites">
        <NativeTabs.Trigger.Label>Invites</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'tray', selected: 'tray.fill' }}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>Account</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function AndroidTabs({ hasUnreadChats }: { hasUnreadChats: boolean }) {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.LINK,
        tabBarInactiveTintColor: colors.MUTED,
        tabBarStyle: {
          borderTopColor: colors.CARD_BORDER,
          backgroundColor: colors.CARD,
        },
        sceneStyle: { backgroundColor: colors.PAGE },
      }}
    >
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'compass' : 'compass-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: 'Chats',
          tabBarBadge: hasUnreadChats ? '' : undefined,
          tabBarBadgeStyle: {
            minWidth: 10,
            maxHeight: 10,
            borderRadius: 5,
            backgroundColor: colors.DANGER,
          },
          tabBarAccessibilityLabel: hasUnreadChats
            ? 'Chats, unread messages'
            : 'Chats',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'chatbubble' : 'chatbubble-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="invites"
        options={{
          title: 'Invites',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'file-tray' : 'file-tray-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
