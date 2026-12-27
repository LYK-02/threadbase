export const initialFilterState = {
  query: '',
  tag: '',
  sort: 'new',
};

const VALID_FIELDS = new Set(['query', 'tag', 'sort']);
const VALID_SORTS = new Set(['new', 'top']);

export function filterReducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD': {
      const key = action.payload?.key;
      const rawValue = action.payload?.value;
      if (!VALID_FIELDS.has(key)) return state;

      if (key === 'sort') {
        const nextSort = VALID_SORTS.has(rawValue) ? rawValue : 'new';
        if (state.sort === nextSort) return state;
        return { ...state, [key]: nextSort };
      }

      if (key === 'tag') {
        const nextTag = typeof rawValue === 'string' ? rawValue.trim().toLowerCase() : '';
        if (state.tag === nextTag) return state;
        return { ...state, [key]: nextTag };
      }

      const nextQuery = typeof rawValue === 'string' ? rawValue : '';
      if (state.query === nextQuery) return state;
      return { ...state, [key]: nextQuery };
    }

    case 'SET_SORT': {
      const nextSort = VALID_SORTS.has(action.payload) ? action.payload : 'new';
      if (state.sort === nextSort) return state;
      return {
        ...state,
        sort: nextSort,
      };
    }

    case 'TOGGLE_TAG': {
      const normalized =
        typeof action.payload === 'string' ? action.payload.trim().toLowerCase() : '';
      const nextTag = state.tag === normalized ? '' : normalized;
      if (state.tag === nextTag) return state;
      return {
        ...state,
        tag: nextTag,
      };
    }

    case 'RESET': {
      if (
        state.query === initialFilterState.query &&
        state.tag === initialFilterState.tag &&
        state.sort === initialFilterState.sort
      ) {
        return state;
      }
      return { ...initialFilterState };
    }

    default:
      return state;
  }
}
