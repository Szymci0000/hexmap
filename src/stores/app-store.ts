import { create } from 'zustand';

type AppState = {
    appName: string;
    dragHexesOn: boolean;
    dragTokensOn: boolean;
};

export const useAppStore = create<AppState>(() => ({
    appName: 'Hexmap',
    dragHexesOn: true, 
    dragTokensOn: true
}));
