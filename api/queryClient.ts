import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { NotLoggedInError } from '@/api/axios';
import { endSession } from '@/lib/session';

// whichever request finds out the session is over, the login screen comes up
function onError(error: Error) {
  if (error instanceof NotLoggedInError) endSession();
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 60 * 1000,
    },
  },
});

export default queryClient;
