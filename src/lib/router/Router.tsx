/**
 * SoftDows EduWeb - Route Manager & History Router
 * Provides true multi-page routing with browser back/forward, deep-linking, and dynamic slug extraction.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

interface RouteParams {
  [key: string]: string;
}

interface RouterContextType {
  currentPath: string;
  params: RouteParams;
  queryParams: URLSearchParams;
  navigate: (to: string, options?: { replace?: boolean; scroll?: boolean }) => void;
  goBack: () => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export function matchPath(pattern: string, pathname: string): { matched: boolean; params: RouteParams } {
  // Normalize leading/trailing slashes
  const normPattern = pattern.replace(/\/+$/, '') || '/';
  const normPath = pathname.replace(/\/+$/, '') || '/';

  const patternSegments = normPattern.split('/').filter(Boolean);
  const pathSegments = normPath.split('/').filter(Boolean);

  if (patternSegments.length !== pathSegments.length) {
    return { matched: false, params: {} };
  }

  const params: RouteParams = {};

  for (let i = 0; i < patternSegments.length; i++) {
    const pSeg = patternSegments[i];
    const aSeg = pathSegments[i];

    if (pSeg.startsWith(':')) {
      const paramName = pSeg.slice(1);
      params[paramName] = decodeURIComponent(aSeg);
    } else if (pSeg.toLowerCase() !== aSeg.toLowerCase()) {
      return { matched: false, params: {} };
    }
  }

  return { matched: true, params };
}

export const RouterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [queryParams, setQueryParams] = useState<URLSearchParams>(() => {
    return new URLSearchParams(window.location.search);
  });

  const navigate = useCallback((to: string, options?: { replace?: boolean; scroll?: boolean }) => {
    if (!to) return;
    
    // Check if external URL
    if (to.startsWith('http://') || to.startsWith('https://')) {
      window.open(to, '_blank', 'noopener,noreferrer');
      return;
    }

    const [pathPart, searchPart] = to.split('?');
    const cleanPath = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

    if (options?.replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }

    setCurrentPath(cleanPath);
    setQueryParams(new URLSearchParams(searchPart || ''));

    if (options?.scroll !== false) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const goBack = useCallback(() => {
    window.history.back();
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setQueryParams(new URLSearchParams(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <RouterContext.Provider
      value={{
        currentPath,
        params: {},
        queryParams,
        navigate,
        goBack,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter(): RouterContextType {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
}

interface RouterLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  children: ReactNode;
  replace?: boolean;
  className?: string;
  activeClassName?: string;
  id?: string;
}

export const RouterLink: React.FC<RouterLinkProps> = ({
  to,
  children,
  replace = false,
  className = '',
  activeClassName = '',
  id,
  onClick,
  ...rest
}) => {
  const { currentPath, navigate } = useRouter();

  const isActive = currentPath === to || (to !== '/' && currentPath.startsWith(to));
  const combinedClassName = `${className} ${isActive && activeClassName ? activeClassName : ''}`.trim();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to, { replace });
    }
  };

  return (
    <a id={id} href={to} onClick={handleClick} className={combinedClassName} {...rest}>
      {children}
    </a>
  );
};
