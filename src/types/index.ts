export interface Asset {
  id: string;
  name: string;
  value: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface NetWorthSnapshot {
  id: string;
  date: Date;
  totalValue: number;
  assets: Asset[];
}

export interface AppState {
  assets: Asset[];
  netWorthHistory: NetWorthSnapshot[];
  isEditMode: boolean;
  selectedAssetFilter: string | null;
  lastUpdateReminder: Date | null;
}

export interface AssetFormData {
  name: string;
  value: number;
}

export type ViewMode = 'view' | 'edit';
