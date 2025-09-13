import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Asset, NetWorthSnapshot, AppState } from '../types';

interface NetWorthDB extends DBSchema {
  assets: {
    key: string;
    value: Asset;
    indexes: {
      'name': string;
      'value': number;
      'createdAt': Date;
    };
  };
  netWorthHistory: {
    key: string;
    value: NetWorthSnapshot;
    indexes: {
      'date': Date;
      'totalValue': number;
    };
  };
  appState: {
    key: string;
    value: AppState & { id: string };
  };
}

class DatabaseService {
  private db: IDBPDatabase<NetWorthDB> | null = null;
  private dbName = 'NetWorthTrackerDB';
  private version = 1;

  async init(): Promise<void> {
    try {
      this.db = await openDB<NetWorthDB>(this.dbName, this.version, {
        upgrade(db) {
          // Create assets store
          if (!db.objectStoreNames.contains('assets')) {
            const assetsStore = db.createObjectStore('assets', { keyPath: 'id' });
            assetsStore.createIndex('name', 'name', { unique: false });
            assetsStore.createIndex('value', 'value', { unique: false });
            assetsStore.createIndex('createdAt', 'createdAt', { unique: false });
          }

          // Create netWorthHistory store
          if (!db.objectStoreNames.contains('netWorthHistory')) {
            const historyStore = db.createObjectStore('netWorthHistory', { keyPath: 'id' });
            historyStore.createIndex('date', 'date', { unique: false });
            historyStore.createIndex('totalValue', 'totalValue', { unique: false });
          }

          // Create appState store
          if (!db.objectStoreNames.contains('appState')) {
            db.createObjectStore('appState', { keyPath: 'id' });
          }
        },
      });
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  private async ensureDB(): Promise<IDBPDatabase<NetWorthDB>> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db;
  }

  // Asset operations
  async saveAsset(asset: Asset): Promise<void> {
    const db = await this.ensureDB();
    await db.put('assets', asset);
  }

  async getAsset(id: string): Promise<Asset | undefined> {
    const db = await this.ensureDB();
    return await db.get('assets', id);
  }

  async getAllAssets(): Promise<Asset[]> {
    const db = await this.ensureDB();
    return await db.getAll('assets');
  }

  async deleteAsset(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('assets', id);
  }

  async updateAsset(asset: Asset): Promise<void> {
    const db = await this.ensureDB();
    await db.put('assets', asset);
  }

  // Net Worth History operations
  async saveNetWorthSnapshot(snapshot: NetWorthSnapshot): Promise<void> {
    const db = await this.ensureDB();
    await db.put('netWorthHistory', snapshot);
  }

  async getAllNetWorthHistory(): Promise<NetWorthSnapshot[]> {
    const db = await this.ensureDB();
    return await db.getAll('netWorthHistory');
  }

  async getNetWorthHistoryByDateRange(startDate: Date, endDate: Date): Promise<NetWorthSnapshot[]> {
    const db = await this.ensureDB();
    const tx = db.transaction('netWorthHistory', 'readonly');
    const store = tx.objectStore('netWorthHistory');
    const index = store.index('date');
    
    const range = IDBKeyRange.bound(startDate, endDate);
    return await index.getAll(range);
  }

  async deleteNetWorthSnapshot(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('netWorthHistory', id);
  }

  // App State operations
  async saveAppState(state: AppState): Promise<void> {
    const db = await this.ensureDB();
    await db.put('appState', { id: 'main', ...state });
  }

  async getAppState(): Promise<AppState | null> {
    const db = await this.ensureDB();
    const result = await db.get('appState', 'main');
    if (result) {
      const { id, ...state } = result;
      return state;
    }
    return null;
  }

  // Bulk operations
  async saveAllAssets(assets: Asset[]): Promise<void> {
    const db = await this.ensureDB();
    const tx = db.transaction('assets', 'readwrite');
    const store = tx.objectStore('assets');
    
    // Clear existing assets
    await store.clear();
    
    // Add all new assets
    for (const asset of assets) {
      await store.add(asset);
    }
    
    await tx.done;
  }

  async saveAllNetWorthHistory(history: NetWorthSnapshot[]): Promise<void> {
    const db = await this.ensureDB();
    const tx = db.transaction('netWorthHistory', 'readwrite');
    const store = tx.objectStore('netWorthHistory');
    
    // Clear existing history
    await store.clear();
    
    // Add all new history
    for (const snapshot of history) {
      await store.add(snapshot);
    }
    
    await tx.done;
  }

  // Utility methods
  async clearAllData(): Promise<void> {
    const db = await this.ensureDB();
    const tx = db.transaction(['assets', 'netWorthHistory', 'appState'], 'readwrite');
    
    await tx.objectStore('assets').clear();
    await tx.objectStore('netWorthHistory').clear();
    await tx.objectStore('appState').clear();
    
    await tx.done;
  }

  async getDatabaseSize(): Promise<number> {
    const db = await this.ensureDB();
    const tx = db.transaction(['assets', 'netWorthHistory', 'appState'], 'readonly');
    
    const assetsCount = await tx.objectStore('assets').count();
    const historyCount = await tx.objectStore('netWorthHistory').count();
    const stateCount = await tx.objectStore('appState').count();
    
    await tx.done;
    return assetsCount + historyCount + stateCount;
  }

  // Export/Import functionality
  async exportData(): Promise<{
    assets: Asset[];
    netWorthHistory: NetWorthSnapshot[];
    appState: AppState | null;
    exportDate: Date;
  }> {
    const assets = await this.getAllAssets();
    const netWorthHistory = await this.getAllNetWorthHistory();
    const appState = await this.getAppState();
    
    return {
      assets,
      netWorthHistory,
      appState,
      exportDate: new Date(),
    };
  }

  async importData(data: {
    assets: Asset[];
    netWorthHistory: NetWorthSnapshot[];
    appState: AppState | null;
  }): Promise<void> {
    if (data.assets) {
      await this.saveAllAssets(data.assets);
    }
    
    if (data.netWorthHistory) {
      await this.saveAllNetWorthHistory(data.netWorthHistory);
    }
    
    if (data.appState) {
      await this.saveAppState(data.appState);
    }
  }

  // Migration from localStorage
  async migrateFromLocalStorage(): Promise<void> {
    try {
      const savedState = localStorage.getItem('netWorthTrackerState');
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        
        // Convert date strings back to Date objects
        if (parsedState.assets) {
          parsedState.assets = parsedState.assets.map((asset: any) => ({
            ...asset,
            createdAt: new Date(asset.createdAt),
            updatedAt: new Date(asset.updatedAt),
          }));
        }
        
        if (parsedState.netWorthHistory) {
          parsedState.netWorthHistory = parsedState.netWorthHistory.map((snapshot: any) => ({
            ...snapshot,
            date: new Date(snapshot.date),
            assets: snapshot.assets.map((asset: any) => ({
              ...asset,
              createdAt: new Date(asset.createdAt),
              updatedAt: new Date(asset.updatedAt),
            })),
          }));
        }
        
        if (parsedState.lastUpdateReminder) {
          parsedState.lastUpdateReminder = new Date(parsedState.lastUpdateReminder);
        }
        
        // Save to IndexedDB
        await this.saveAppState(parsedState);
        
        // Clear localStorage
        localStorage.removeItem('netWorthTrackerState');
        
        console.log('Successfully migrated data from localStorage to IndexedDB');
      }
    } catch (error) {
      console.error('Failed to migrate from localStorage:', error);
    }
  }
}

// Create singleton instance
export const databaseService = new DatabaseService();

// Initialize database on import
databaseService.init().catch(console.error);
