'use client';

import { useReducer } from 'react';

export type CapsuleMode = 'idle' | 'minimised' | 'dock' | 'tray';

export type CapsuleTrigger = 'emblem' | 'cta' | null;

export interface CapsuleState {
  readonly mode: CapsuleMode;
  readonly nudgeActive: boolean;
  readonly nudgedThisPage: boolean;
  readonly lastTrigger: CapsuleTrigger;
}

export type CapsuleAction =
  | { readonly type: 'OPEN_DOCK' }
  | { readonly type: 'OPEN_TRAY' }
  | { readonly type: 'CLOSE_TO_IDLE' }
  | { readonly type: 'CLOSE_AFTER_NAV'; readonly scrolledDown: boolean }
  | { readonly type: 'MINIMISE' }
  | { readonly type: 'RESTORE' }
  | { readonly type: 'NUDGE_END_OF_PAGE' }
  | { readonly type: 'ROUTE_CHANGE' };

const initialState: CapsuleState = {
  mode: 'idle',
  nudgeActive: false,
  nudgedThisPage: false,
  lastTrigger: null,
};

export function capsuleReducer(
  state: CapsuleState,
  action: CapsuleAction,
): CapsuleState {
  switch (action.type) {
    case 'OPEN_DOCK': {
      if (state.mode === 'dock') {
        return { ...state, mode: 'idle' };
      }
      return {
        ...state,
        mode: 'dock',
        lastTrigger: 'emblem',
      };
    }

    case 'OPEN_TRAY': {
      if (state.mode === 'tray') {
        return { ...state, mode: 'idle' };
      }
      return {
        ...state,
        mode: 'tray',
        lastTrigger: 'cta',
      };
    }

    case 'CLOSE_TO_IDLE': {
      if (state.mode === 'idle') {
        return state;
      }
      return {
        ...state,
        mode: 'idle',
      };
    }

    case 'CLOSE_AFTER_NAV': {
      return {
        ...state,
        mode: action.scrolledDown ? 'minimised' : 'idle',
      };
    }

    case 'MINIMISE': {
      if (state.mode !== 'idle') {
        return state;
      }
      return {
        ...state,
        mode: 'minimised',
      };
    }

    case 'RESTORE': {
      if (state.mode !== 'minimised') {
        return state;
      }
      return {
        ...state,
        mode: 'idle',
      };
    }

    case 'NUDGE_END_OF_PAGE': {
      if (state.nudgedThisPage) {
        return state;
      }
      return {
        ...state,
        mode: state.mode === 'minimised' ? 'idle' : state.mode,
        nudgeActive: true,
        nudgedThisPage: true,
      };
    }

    case 'ROUTE_CHANGE': {
      return {
        mode: 'idle',
        nudgeActive: false,
        nudgedThisPage: false,
        lastTrigger: null,
      };
    }

    default:
      return state;
  }
}

export function useCapsuleState() {
  return useReducer(capsuleReducer, initialState);
}
