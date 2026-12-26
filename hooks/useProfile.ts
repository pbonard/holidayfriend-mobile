import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKey } from '@/constants';
import {
  dwellOnProfile,
  getMyProfileBrief,
  getMyProfileForm,
  getProfile,
  getProfileBrief,
  getProfileStatus,
  reportProfile,
  saveProfile,
} from '@/api/profile';

export function useProfileStatus() {
  return useQuery({
    queryKey: [queryKey.PROFILE, queryKey.GET_PROFILE_STATUS],
    queryFn: getProfileStatus,
    // asked again on every visit: finishing onboarding changes the answer, and so does another account logging in
    gcTime: 0,
  });
}

// what the setup form starts from: one's profile, or null for someone new. read each time the form opens
export function useMyProfileForm() {
  return useQuery({
    queryKey: [queryKey.PROFILE, queryKey.GET_MY_PROFILE_FORM],
    queryFn: getMyProfileForm,
    gcTime: 0,
    staleTime: Infinity,
  });
}

export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveProfile,
    // the profile's status and brief: having one now, and its name and city
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [queryKey.PROFILE] }),
  });
}

export function useMyProfileBrief() {
  return useQuery({
    queryKey: [queryKey.PROFILE, queryKey.GET_MY_PROFILE_BRIEF],
    queryFn: getMyProfileBrief,
  });
}

// a person's profile page. saving one's own profile refreshes it too, it's under queryKey.PROFILE. each fetch of
// someone else's counts as a look at them
export function useGetProfile(id: string) {
  return useQuery({
    queryKey: [queryKey.PROFILE, queryKey.GET_PROFILE, id],
    queryFn: () => getProfile(id),
  });
}

// who a chat is with, their name and city. under queryKey.PROFILE too, so a saved name shows
export function useGetProfileBrief(id: string) {
  return useQuery({
    queryKey: [queryKey.PROFILE, queryKey.GET_PROFILE_BRIEF, id],
    queryFn: () => getProfileBrief(id),
  });
}

export function useReportProfile() {
  return useMutation({ mutationFn: reportProfile });
}

export function useDwellOnProfile() {
  return useMutation({ mutationFn: dwellOnProfile });
}
