import { useCallback, useMemo, useReducer } from "react";
import { STAR_ID } from "./config";
import type { Garland, PlacedOrnament, Point, SkeinId, Tool } from "./types";

type State = {
  garlands: Garland[];
  placed: PlacedOrnament[];
  tool: Tool;
};

type Action =
  | { type: "setTool"; tool: Tool }
  | { type: "addGarland"; garland: Garland }
  | { type: "undoGarland" }
  | { type: "place"; item: PlacedOrnament }
  | { type: "erase"; garlandIds: string[]; uids: string[] };

const initialState: State = {
  garlands: [],
  placed: [],
  tool: "warm",
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "setTool":
      return state.tool === action.tool ? state : { ...state, tool: action.tool };
    case "addGarland":
      return { ...state, garlands: [...state.garlands, action.garland] };
    case "undoGarland":
      return state.garlands.length ? { ...state, garlands: state.garlands.slice(0, -1) } : state;
    case "place": {
      const { item } = action;
      return { ...state, placed: [...state.placed.filter((p) => p.uid !== item.uid), item] };
    }
    case "erase": {
      if (!action.garlandIds.length && !action.uids.length) return state;
      return {
        ...state,
        garlands: state.garlands.filter((g) => !action.garlandIds.includes(g.id)),
        placed: state.placed.filter((p) => !action.uids.includes(p.uid)),
      };
    }
  }
}

export function useDecoration() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const selectTool = useCallback((tool: Tool) => dispatch({ type: "setTool", tool }), []);

  const addGarland = useCallback(
    (skeinId: SkeinId, points: Point[]) =>
      dispatch({ type: "addGarland", garland: { id: `${skeinId}-${performance.now()}`, skeinId, points } }),
    [],
  );

  const undoGarland = useCallback(() => dispatch({ type: "undoGarland" }), []);

  const place = useCallback((uid: string | null, defId: string, x: number, y: number) => {
    const now = performance.now();
    const nextUid = uid ?? (defId === STAR_ID ? STAR_ID : `${defId}-${now}`);
    dispatch({ type: "place", item: { uid: nextUid, defId, x, y, placedAt: now } });
  }, []);

  const erase = useCallback(
    (garlandIds: string[], uids: string[]) => dispatch({ type: "erase", garlandIds, uids }),
    [],
  );

  const hasStar = useMemo(() => state.placed.some((p) => p.defId === STAR_ID), [state.placed]);

  return { ...state, hasStar, selectTool, addGarland, undoGarland, place, erase };
}
