import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, Asset, NetWorthSnapshot, AssetFormData } from '../types';
import { databaseService } from '../services/database';

interface AppContextType {
  state: AppState;
  addAsset: (assetData: AssetFormData) => void;
  updateAsset: (id: string, assetData: AssetFormData) => void;
  deleteAsset: (id: string) => void;
  toggleEditMode: () => void;
  setSelectedAssetFilter: (assetId: string | null) => void;
  updateAssetValue: (id: string, newValue: number) => void;
  createNetWorthSnapshot: () => void;
  dismissUpdateReminder: () => void;
}

type AppAction =
  | { type: 'ADD_ASSET'; payload: Asset }
  | { type: 'UPDATE_ASSET'; payload: { id: string; assetData: AssetFormData } }
  | { type: 'DELETE_ASSET'; payload: string }
  | { type: 'TOGGLE_EDIT_MODE' }
  | { type: 'SET_SELECTED_ASSET_FILTER'; payload: string | null }
  | { type: 'UPDATE_ASSET_VALUE'; payload: { id: string; newValue: number } }
  | { type: 'CREATE_NET_WORTH_SNAPSHOT'; payload: NetWorthSnapshot }
  | { type: 'DISMISS_UPDATE_REMINDER' }
  | { type: 'LOAD_STATE'; payload: AppState };

const initialState: AppState = {
  assets: [],
  netWorthHistory: [],
  isEditMode: false,
  selectedAssetFilter: null,
  lastUpdateReminder: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_ASSET':
      return {
        ...state,
        assets: [...state.assets, action.payload],
      };
    case 'UPDATE_ASSET':
      return {
        ...state,
        assets: state.assets.map(asset =>
          asset.id === action.payload.id
            ? {
                ...asset,
                name: action.payload.assetData.name,
                value: action.payload.assetData.value,
                updatedAt: new Date(),
              }
            : asset
        ),
      };
    case 'DELETE_ASSET':
      return {
        ...state,
        assets: state.assets.filter(asset => asset.id !== action.payload),
        selectedAssetFilter: state.selectedAssetFilter === action.payload ? null : state.selectedAssetFilter,
      };
    case 'TOGGLE_EDIT_MODE':
      return {
        ...state,
        isEditMode: !state.isEditMode,
      };
    case 'SET_SELECTED_ASSET_FILTER':
      return {
        ...state,
        selectedAssetFilter: action.payload,
      };
    case 'UPDATE_ASSET_VALUE':
      return {
        ...state,
        assets: state.assets.map(asset =>
          asset.id === action.payload.id
            ? { ...asset, value: action.payload.newValue, updatedAt: new Date() }
            : asset
        ),
      };
    case 'CREATE_NET_WORTH_SNAPSHOT':
      return {
        ...state,
        netWorthHistory: [...state.netWorthHistory, action.payload],
      };
    case 'DISMISS_UPDATE_REMINDER':
      return {
        ...state,
        lastUpdateReminder: new Date(),
      };
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load state from IndexedDB on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        // First, migrate any existing localStorage data
        await databaseService.migrateFromLocalStorage();
        
        // Load assets from IndexedDB
        const assets = await databaseService.getAllAssets();
        
        // Load net worth history from IndexedDB
        const netWorthHistory = await databaseService.getAllNetWorthHistory();
        
        // Load app state from IndexedDB
        const savedState = await databaseService.getAppState();
        
        // Create complete state
        const completeState: AppState = {
          assets: assets || [],
          netWorthHistory: netWorthHistory || [],
          isEditMode: savedState?.isEditMode || false,
          selectedAssetFilter: savedState?.selectedAssetFilter || null,
          lastUpdateReminder: savedState?.lastUpdateReminder || null,
        };
        
        dispatch({ type: 'LOAD_STATE', payload: completeState });
      } catch (error) {
        console.error('Failed to load saved state:', error);
      }
    };
    
    loadState();
  }, []);

  // Save state to IndexedDB whenever state changes
  useEffect(() => {
    const saveState = async () => {
      try {
        await databaseService.saveAppState(state);
      } catch (error) {
        console.error('Failed to save state:', error);
      }
    };
    
    saveState();
  }, [state]);

  const addAsset = async (assetData: AssetFormData) => {
    const newAsset: Asset = {
      id: Date.now().toString(),
      name: assetData.name,
      value: assetData.value,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    dispatch({ type: 'ADD_ASSET', payload: newAsset });
    
    // Save to IndexedDB immediately
    try {
      await databaseService.saveAsset(newAsset);
      
      // Create a snapshot after adding the asset
      const updatedAssets = [...state.assets, newAsset];
      const totalValue = updatedAssets.reduce((sum, asset) => sum + asset.value, 0);
      const snapshot: NetWorthSnapshot = {
        id: `snapshot-${Date.now()}`,
        date: new Date(),
        totalValue,
        assets: updatedAssets,
      };
      
      await databaseService.saveNetWorthSnapshot(snapshot);
      dispatch({ type: 'CREATE_NET_WORTH_SNAPSHOT', payload: snapshot });
    } catch (error) {
      console.error('Failed to save asset to database:', error);
    }
  };

  const updateAsset = async (id: string, assetData: AssetFormData) => {
    dispatch({ type: 'UPDATE_ASSET', payload: { id, assetData } });
    
    // Save updated asset to IndexedDB immediately
    try {
      const updatedAsset = state.assets.find(asset => asset.id === id);
      if (updatedAsset) {
        const newAsset = {
          ...updatedAsset,
          name: assetData.name,
          value: assetData.value,
          updatedAt: new Date(),
        };
        await databaseService.saveAsset(newAsset);
      }
    } catch (error) {
      console.error('Failed to update asset in database:', error);
    }
  };

  const deleteAsset = async (id: string) => {
    dispatch({ type: 'DELETE_ASSET', payload: id });
    
    // Delete from IndexedDB immediately
    try {
      await databaseService.deleteAsset(id);
    } catch (error) {
      console.error('Failed to delete asset from database:', error);
    }
  };

  const toggleEditMode = () => {
    dispatch({ type: 'TOGGLE_EDIT_MODE' });
  };

  const setSelectedAssetFilter = (assetId: string | null) => {
    dispatch({ type: 'SET_SELECTED_ASSET_FILTER', payload: assetId });
  };

  const updateAssetValue = async (id: string, newValue: number) => {
    dispatch({ type: 'UPDATE_ASSET_VALUE', payload: { id, newValue } });
    
    // Save updated asset to IndexedDB immediately
    try {
      const updatedAsset = state.assets.find(asset => asset.id === id);
      if (updatedAsset) {
        const newAsset = {
          ...updatedAsset,
          value: newValue,
          updatedAt: new Date(),
        };
        await databaseService.saveAsset(newAsset);
        
        // Create a snapshot after updating the asset value
        const updatedAssets = state.assets.map(asset => 
          asset.id === id ? newAsset : asset
        );
        const totalValue = updatedAssets.reduce((sum, asset) => sum + asset.value, 0);
        const snapshot: NetWorthSnapshot = {
          id: `snapshot-${Date.now()}`,
          date: new Date(),
          totalValue,
          assets: updatedAssets,
        };
        
        await databaseService.saveNetWorthSnapshot(snapshot);
        dispatch({ type: 'CREATE_NET_WORTH_SNAPSHOT', payload: snapshot });
      }
    } catch (error) {
      console.error('Failed to update asset value in database:', error);
    }
  };

  const createNetWorthSnapshot = async () => {
    const totalValue = state.assets.reduce((sum, asset) => sum + asset.value, 0);
    const snapshot: NetWorthSnapshot = {
      id: Date.now().toString(),
      date: new Date(),
      totalValue,
      assets: [...state.assets],
    };
    dispatch({ type: 'CREATE_NET_WORTH_SNAPSHOT', payload: snapshot });
    
    // Save snapshot to IndexedDB immediately
    try {
      await databaseService.saveNetWorthSnapshot(snapshot);
    } catch (error) {
      console.error('Failed to save net worth snapshot to database:', error);
    }
  };

  const dismissUpdateReminder = () => {
    dispatch({ type: 'DISMISS_UPDATE_REMINDER' });
  };

  const value: AppContextType = {
    state,
    addAsset,
    updateAsset,
    deleteAsset,
    toggleEditMode,
    setSelectedAssetFilter,
    updateAssetValue,
    createNetWorthSnapshot,
    dismissUpdateReminder,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
