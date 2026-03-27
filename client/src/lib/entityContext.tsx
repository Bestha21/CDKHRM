import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Entity } from "@shared/schema";

interface EntityContextType {
  entities: Entity[];
  selectedEntityId: number | null;
  setSelectedEntityId: (id: number | null) => void;
  selectedEntity: Entity | undefined;
  isLoading: boolean;
  entityFilterParam: string;
}

const EntityContext = createContext<EntityContextType>({
  entities: [],
  selectedEntityId: null,
  setSelectedEntityId: () => {},
  selectedEntity: undefined,
  isLoading: false,
  entityFilterParam: "",
});

export function EntityProvider({ children }: { children: ReactNode }) {
  const [selectedEntityId, setSelectedEntityIdState] = useState<number | null>(() => {
    const stored = localStorage.getItem("selectedEntityId");
    return stored ? Number(stored) : null;
  });

  const { data: entities = [], isLoading } = useQuery<Entity[]>({
    queryKey: ["/api/entities"],
  });

  const setSelectedEntityId = (id: number | null) => {
    setSelectedEntityIdState(id);
    if (id === null) {
      localStorage.removeItem("selectedEntityId");
    } else {
      localStorage.setItem("selectedEntityId", String(id));
    }
  };

  const selectedEntity = entities.find(e => e.id === selectedEntityId);

  const entityFilterParam = selectedEntityId ? `entityId=${selectedEntityId}` : "";

  return (
    <EntityContext.Provider value={{
      entities,
      selectedEntityId,
      setSelectedEntityId,
      selectedEntity,
      isLoading,
      entityFilterParam,
    }}>
      {children}
    </EntityContext.Provider>
  );
}

export function useEntity() {
  return useContext(EntityContext);
}
