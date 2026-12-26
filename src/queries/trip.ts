import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { useSubscription } from '@/hooks/useSubscription'
import { useToast } from '@/hooks/useToast'
import {
  cloneTrip,
  createTrip,
  deleteTrip,
  editTrip,
  getTrip,
  updateTripVisibility,
} from '@/lib/api'
import { Mixpanel } from '@/lib/mixpanel'
import { CreateTrip, EditTrip, Trip, Visibility } from '@/types/trip'
import { User } from '@/types/user'

import { USER_QUERY } from './user'

// export const TRIP_FEED = 'trip-feed'
// export const useTripFeed = () => {
//   return useQuery(TRIP_FEED, async () => {
//     const res = await getTripFeed()
//     return res.data
//   })
// }

export const TRIP_QUERY = 'trip-query'

export const tripQueryOptions = (id: string | number) =>
  queryOptions({
    queryKey: [TRIP_QUERY, id],
    queryFn: async () => {
      const res = await getTrip(id)
      return res.data
    },
    refetchInterval: query => {
      const status = query.state.data?.enrich_status
      if (status === 'pending' || status === 'processing') return 2000
      return false
    },
  })

export const useTripQuery = (id?: string | number) => {
  return useQuery({
    queryKey: [TRIP_QUERY, id],
    queryFn: async () => {
      const res = await getTrip(id)
      return res.data
    },
    enabled: !!id,
    refetchInterval: query => {
      const status = query.state.data?.enrich_status
      if (status === 'pending' || status === 'processing') return 2000
      return false
    },
  })
}

export const useCreateTrip = () => {
  const queryClient = useQueryClient()
  const { openUpgrade } = useSubscription()
  return useMutation({
    mutationFn: async (params: CreateTrip) => {
      const res = await createTrip(params)
      Mixpanel.track('Trip:Create')
      return res.data
    },
    onSuccess: ({ id }) =>
      queryClient.invalidateQueries({ queryKey: [TRIP_QUERY, id] }),
    onError: (error: { response?: { status?: number } }) => {
      // The client-side limit check normally catches this first; a 402 here
      // means the server disagreed, so go straight to the paywall.
      if (error?.response?.status === 402) openUpgrade('server_402')
    },
  })
}

export const useUpdateTrip = () => {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  return useMutation({
    mutationFn: async (params: EditTrip) => {
      const res = await editTrip(params)
      Mixpanel.track('Trip:Update')
      return res.data
    },
    onSuccess: data => {
      toast({
        title: '✅ Trip saved',
      })
      queryClient.invalidateQueries({ queryKey: [TRIP_QUERY, data.id] })
    },
  })
}

export const useUpdateTripVisibility = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: { id: number; visibility: Visibility }) => {
      const res = await updateTripVisibility(params.id, params.visibility)
      return res.data
    },
    onSuccess: ({ id, visibility }) => {
      // The trip is cached by its id as a string and as a number, and again in
      // the user's list.
      queryClient.setQueriesData<Trip>({ queryKey: [TRIP_QUERY] }, trip =>
        trip?.id === id ? { ...trip, visibility } : trip
      )
      queryClient.setQueryData<User>(
        [USER_QUERY],
        user =>
          user && {
            ...user,
            trips: user.trips.map(t => (t.id === id ? { ...t, visibility } : t)),
          }
      )
    },
  })
}

// export const useUploadTripImage = () => {
//   const queryClient = useQueryClient()
//   return useMutation(
//     async (params: UploadImage) => {
//       const res = await uploadTripImage(params)
//       return res.data
//     },
//     {
//       onSuccess: (data) => {
//         queryClient.setQueryData<Trip>(
//           [TRIP_QUERY, `${data.pack_id}`],
//           (oldData: any) => ({ ...oldData, images: [...oldData.images, data] })
//         )
//       }
//     }
//   )
// }

// export const useUpdateTripImage = () => {
//   const queryClient = useQueryClient()
//   return useMutation(
//     async (params: UpdateTripImage) => {
//       const res = await updateTripImage(params)
//       return res.data
//     },
//     {
//       onSuccess: (data) => {
//         queryClient.setQueriesData<Trip>(
//           [TRIP_QUERY, `${data.pack_id}`],
//           (oldData: any) => {
//             const images = [...oldData.images]
//             const imageIdx = images.findIndex((rec) => rec.id === data.id)
//             images.splice(imageIdx, 1, data)
//             return { ...oldData, images }
//           }
//         )
//       }
//     }
//   )
// }

// export const useUpdateImageOrder = () => {
//   const queryClient = useQueryClient()
//   return useMutation(
//     async (params: UpdateTripPhotoOrder) => {
//       const res = await updateImageOrder(params)
//       return res.data
//     },
//     {
//       onSuccess: (data: any) => {
//         const packId = !!data.length ? data[0].pack_id : undefined
//         if (!packId) return
//         queryClient.setQueriesData<Trip>(
//           [TRIP_QUERY, packId],
//           (oldData: any) => ({ ...oldData, images: data })
//         )
//       }
//     }
//   )
// }

// export const useDeleteImage = () => {
//   const queryClient = useQueryClient()
//   return useMutation(
//     async (params: { tripId: number; imageId: number }) => {
//       const res = await deleteTripImage(params.tripId, params.imageId)
//       return res.data
//     },
//     {
//       onSuccess: (data: any) => {
//         queryClient.setQueriesData<Trip>(
//           [TRIP_QUERY, data.trip_id],
//           (oldData: any) => {
//             const images = [...oldData.images].filter(
//               (rec) => rec.id !== parseInt(data.image_id, 10)
//             )
//             return { ...oldData, images }
//           }
//         )
//       }
//     }
//   )
// }

export const useCloneTrip = () => {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const { openUpgrade } = useSubscription()
  return useMutation({
    mutationFn: async (tripId: number) => {
      const res = await cloneTrip(tripId)
      Mixpanel.track('Trip:Clone')
      return res.data
    },
    onSuccess: () => {
      toast({
        title: 'Trip cloned',
      })
      queryClient.invalidateQueries({ queryKey: [USER_QUERY] })
    },
    onError: (error: { response?: { status?: number } }) => {
      // The client-side limit check normally catches this first; a 402 here
      // means the server disagreed, so go straight to the paywall.
      if (error?.response?.status === 402) openUpgrade('server_402')
    },
  })
}

export const useDeleteTrip = () => {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  return useMutation({
    mutationFn: async (params: number) => {
      const res = await deleteTrip(params)
      Mixpanel.track('Trip:Delete')
      return res.data
    },
    onSuccess: () => {
      toast({
        title: 'Trip deleted',
      })
      queryClient.invalidateQueries({ queryKey: [USER_QUERY] })
    },
  })
}
