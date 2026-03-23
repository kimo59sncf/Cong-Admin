import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateLeave,
  useUpdateLeaveStatus,
  useDeleteLeave,
  useCreateEmployee,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function useLeaveMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidateLeaves = () => {
    // Invalidate any query key that starts with /api/leaves or /api/leave-balance
    queryClient.invalidateQueries({ queryKey: ['/api/leaves'] });
    queryClient.invalidateQueries({ queryKey: ['/api/leave-balance'] });
  };

  const createLeave = useCreateLeave({
    mutation: { 
      onSuccess: () => {
        invalidateLeaves();
        toast({ title: "Succès", description: "Demande de congé envoyée." });
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Erreur", description: "Échec de la demande." });
      }
    }
  });

  const updateLeaveStatus = useUpdateLeaveStatus({
    mutation: { 
      onSuccess: () => {
        invalidateLeaves();
        toast({ title: "Statut mis à jour", description: "La demande a été traitée." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Erreur", description: "Impossible de mettre à jour le statut." });
      }
    }
  });

  const deleteLeave = useDeleteLeave({
    mutation: { 
      onSuccess: () => {
        invalidateLeaves();
        toast({ title: "Supprimé", description: "La demande a été annulée." });
      }
    }
  });

  const createEmployee = useCreateEmployee({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/employees'] });
        toast({ title: "Succès", description: "Nouvel employé créé." });
      }
    }
  });

  return { createLeave, updateLeaveStatus, deleteLeave, createEmployee };
}
