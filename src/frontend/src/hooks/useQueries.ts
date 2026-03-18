import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export interface ReservationForm {
  guestName: string;
  phone: string;
  date: string;
  time: string;
  numberOfGuests: number;
  specialRequests: string;
}

export function useAllReservations() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["reservations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReservations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMakeReservation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (form: ReservationForm) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.makeReservation(
        form.guestName,
        form.phone,
        form.date,
        form.time,
        BigInt(form.numberOfGuests),
        form.specialRequests,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
    },
  });
}
