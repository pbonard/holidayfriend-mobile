import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof Ionicons>['name'];

// the profile's prompts, in order: asked by onboarding's about step, answered on a profile's page
export const PROMPTS = [
  { name: 'grewUpIn', label: 'I grew up in', icon: 'home-outline' },
  { name: 'languages', label: 'Languages I speak', icon: 'globe-outline' },
  {
    name: 'dreamDestination',
    label: "Where I've always wanted to go",
    icon: 'paper-plane-outline',
  },
  { name: 'obsession', label: "I'm obsessed with", icon: 'heart-outline' },
  {
    name: 'localSpot',
    label: 'My favorite local spot',
    icon: 'location-outline',
  },
  { name: 'bestTrip', label: 'Best trip so far', icon: 'briefcase-outline' },
  { name: 'birthDecade', label: 'Decade I was born', icon: 'time-outline' },
  { name: 'funFact', label: 'My fun fact', icon: 'bulb-outline' },
] as const satisfies readonly { name: string; label: string; icon: IconName }[];
