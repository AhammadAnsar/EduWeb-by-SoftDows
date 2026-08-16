/**
 * SoftDows EduWeb - Institution Context (Single Source of Truth)
 * Delivers dynamic institution profile, branding colors, navigation trees, and layout preferences.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { InstitutionSettings, MenuItem, HomepageLayout } from '@/src/types';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { DEFAULT_INSTITUTION_SETTINGS, DEFAULT_MENU_ITEMS, DEFAULT_HOMEPAGE_LAYOUT } from '@/src/lib/services/defaultData';

interface InstitutionContextType {
  institution: InstitutionSettings;
  menus: MenuItem[];
  homepageLayout: HomepageLayout;
  isLoading: boolean;
  loading: boolean;
  updateSettings: (newSettings: Partial<InstitutionSettings>) => Promise<InstitutionSettings>;
  updateMenus: (newMenus: MenuItem[]) => Promise<MenuItem[]>;
  updateHomepageLayout: (layout: HomepageLayout) => Promise<HomepageLayout>;
  refreshInstitutionData: () => Promise<void>;
}

const InstitutionContext = createContext<InstitutionContextType | undefined>(undefined);

export const InstitutionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [institution, setInstitution] = useState<InstitutionSettings>(() => {
    try {
      const cached = localStorage.getItem('eduweb_cached_institution');
      if (cached) return JSON.parse(cached);
    } catch {}
    return DEFAULT_INSTITUTION_SETTINGS;
  });

  const [menus, setMenus] = useState<MenuItem[]>(() => {
    try {
      const cached = localStorage.getItem('eduweb_cached_menus');
      if (cached) return JSON.parse(cached);
    } catch {}
    return DEFAULT_MENU_ITEMS;
  });

  const [homepageLayout, setHomepageLayout] = useState<HomepageLayout>(() => {
    try {
      const cached = localStorage.getItem('eduweb_cached_layout');
      if (cached) return JSON.parse(cached);
    } catch {}
    return DEFAULT_HOMEPAGE_LAYOUT;
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const applyThemeVariables = useCallback((settings: InstitutionSettings) => {
    const root = document.documentElement;
    if (settings?.theme) {
      root.style.setProperty('--color-primary', settings.theme.primaryColor || '#047857');
      root.style.setProperty('--color-secondary', settings.theme.secondaryColor || '#D97706');
      root.style.setProperty('--color-accent', settings.theme.accentColor || '#1E3A8A');
    }
  }, []);

  const refreshInstitutionData = useCallback(async () => {
    try {
      // Silent background sync
      const [fetchedSettings, fetchedMenus, fetchedLayout] = await Promise.all([
        InstitutionService.getSettings(),
        InstitutionService.getMenus(),
        InstitutionService.getHomepageLayout(),
      ]);

      setInstitution(fetchedSettings);
      setMenus(fetchedMenus);
      setHomepageLayout(fetchedLayout);
      applyThemeVariables(fetchedSettings);

      // Save to cache for instant subsequent loads
      try {
        localStorage.setItem('eduweb_cached_institution', JSON.stringify(fetchedSettings));
        localStorage.setItem('eduweb_cached_menus', JSON.stringify(fetchedMenus));
        localStorage.setItem('eduweb_cached_layout', JSON.stringify(fetchedLayout));
      } catch (e) {
        console.warn('Failed to cache institution data:', e);
      }
    } catch (error) {
      console.warn('[EduWeb] Failed to fetch remote institution data, running on cache:', error);
    } finally {
      setIsLoading(false);
    }
  }, [applyThemeVariables]);

  useEffect(() => {
    refreshInstitutionData();
  }, [refreshInstitutionData]);

  const updateSettings = async (newSettings: Partial<InstitutionSettings>): Promise<InstitutionSettings> => {
    const updated = await InstitutionService.updateSettings(newSettings);
    setInstitution(updated);
    applyThemeVariables(updated);
    return updated;
  };

  const updateMenus = async (newMenus: MenuItem[]): Promise<MenuItem[]> => {
    const updated = await InstitutionService.updateMenus(newMenus);
    setMenus(updated);
    return updated;
  };

  const updateHomepageLayout = async (layout: HomepageLayout): Promise<HomepageLayout> => {
    const updated = await InstitutionService.updateHomepageLayout(layout);
    setHomepageLayout(updated);
    return updated;
  };

  return (
    <InstitutionContext.Provider
      value={{
        institution,
        menus,
        homepageLayout,
        isLoading,
        loading: isLoading,
        updateSettings,
        updateMenus,
        updateHomepageLayout,
        refreshInstitutionData,
      }}
    >
      {children}
    </InstitutionContext.Provider>
  );
};

export function useInstitution(): InstitutionContextType {
  const context = useContext(InstitutionContext);
  if (!context) {
    throw new Error('useInstitution must be used within an InstitutionProvider');
  }
  return context;
}
