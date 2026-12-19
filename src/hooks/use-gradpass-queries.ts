import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

import {
  adminApi,
  ordersApi,
  portalsApi,
  projectsApi,
  requestsApi,
  toolsApi,
  type CreateOrderPayload,
  type CreateRequestPayload,
  type ToolFilterParams,
} from "@/lib/api-client";
import type { Tool, ToolRequest } from "@/lib/gradpass-data";

export const queryKeys = {
  tools: {
    all: ["tools"] as const,
    list: (filters: ToolFilterParams) => ["tools", "list", filters] as const,
    detail: (toolId: string) => ["tools", "detail", toolId] as const,
  },
  projects: {
    all: ["projects"] as const,
  },
  requests: {
    all: ["requests"] as const,
  },
  orders: {
    all: ["orders"] as const,
  },
  portals: {
    all: ["portals"] as const,
  },
  admin: {
    overview: ["admin", "overview"] as const,
  },
};

export function useToolsQuery(filters: ToolFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.tools.list(filters),
    queryFn: () => toolsApi.list(filters),
    placeholderData: (prev) => prev,
  });
}

export function useToolQuery(toolId: string, options?: Pick<UseQueryOptions<Tool>, "initialData">) {
  return useQuery({
    queryKey: queryKeys.tools.detail(toolId),
    queryFn: () => toolsApi.getById(toolId),
    ...options,
  });
}

export function useProjectsQuery() {
  return useQuery({
    queryKey: queryKeys.projects.all,
    queryFn: () => projectsApi.list(),
  });
}

export function useRequestsQuery() {
  return useQuery({
    queryKey: queryKeys.requests.all,
    queryFn: () => requestsApi.list(),
  });
}

export function useCreateRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRequestPayload) => requestsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.requests.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview });
    },
  });
}

export function useToggleRequestVoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => requestsApi.toggleVote(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.requests.all });
      const previous = queryClient.getQueryData<{
        requests: ToolRequest[];
        votedIds: string[];
      }>(queryKeys.requests.all);

      if (previous) {
        const hasVoted = previous.votedIds.includes(id);
        const nextVotedIds = hasVoted
          ? previous.votedIds.filter((v) => v !== id)
          : [...previous.votedIds, id];
        const nextRequests = previous.requests
          .map((r) =>
            r.id === id ? { ...r, votes: Math.max(0, r.votes + (hasVoted ? -1 : 1)) } : r,
          )
          .sort((a, b) => b.votes - a.votes);

        queryClient.setQueryData(queryKeys.requests.all, {
          requests: nextRequests,
          votedIds: nextVotedIds,
        });
      }

      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.requests.all, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.requests.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview });
    },
  });
}

export function useOrdersQuery() {
  return useQuery({
    queryKey: queryKeys.orders.all,
    queryFn: () => ordersApi.list(),
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => ordersApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

export function usePortalsQuery() {
  return useQuery({
    queryKey: queryKeys.portals.all,
    queryFn: () => portalsApi.list(),
  });
}

export function useTogglePortalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, connected }: { id: string; connected: boolean }) =>
      portalsApi.toggle(id, connected),
    onMutate: async ({ id, connected }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.portals.all });
      const previous = queryClient.getQueryData(queryKeys.portals.all);
      queryClient.setQueryData<Array<{ id: string; connected: boolean }>>(
        queryKeys.portals.all,
        (old) => old?.map((p) => (p.id === id ? { ...p, connected } : p)) ?? old,
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.portals.all, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.portals.all });
    },
  });
}

export function useAdminOverviewQuery() {
  return useQuery({
    queryKey: queryKeys.admin.overview,
    queryFn: () => adminApi.getOverview(),
  });
}
