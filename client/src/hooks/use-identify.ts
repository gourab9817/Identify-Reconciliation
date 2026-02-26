import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { IdentifyRequest, IdentifyResponse } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useIdentifyContact() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: IdentifyRequest) => {
      const res = await fetch(api.contacts.identify.path, {
        method: api.contacts.identify.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to identify contact");
      }

      const responseData = await res.json();
      return responseData as IdentifyResponse;
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Identification Failed",
        description: error.message,
      });
    },
  });
}
