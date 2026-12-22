import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { NavigationAction, ViewType } from "../types";
import { LAST_ROUTE_STORAGE_KEY, ROUTE_PATH_MAP, ROUTE_TO_VIEW_MAP } from "../routes/routesConfig";

/** Path URL untuk sebuah ViewType: slug bersih bila ada di ROUTE_PATH_MAP. */
function viewToRoutePath(view: ViewType): string {
  return ROUTE_PATH_MAP[view] ?? encodeURIComponent(view);
}

const LEGACY_VIEW_ALIASES: Record<string, ViewType> = {
  "manajemen klien": ViewType.CLIENTS,
  "laporan klien": ViewType.CLIENT_REPORTS,
  proyek: ViewType.CLIENTS,
  acara: ViewType.CLIENTS,
};

function decodeRoutePath(path: string): string {
  return path
    .split("/")
    .map(segment => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/");
}

export function resolveAuthenticatedViewFromHash(hash: string): ViewType | null {
  const rawRoute = hash.startsWith("#") ? hash.slice(1) : hash;
  const path = rawRoute.split("?")[0].replace(/^\/+/, "");
  if (!path) return null;

  const decodedPath = decodeRoutePath(path);
  const segments = decodedPath.split("/").filter(Boolean);
  const firstSegment = segments[0];
  if (!firstSegment) return null;

  if (firstSegment.toLowerCase() === "gallery" && decodedPath.includes("/")) return null;

  const routeView = ROUTE_TO_VIEW_MAP[firstSegment.toLowerCase()];
  if (routeView && routeView !== ViewType.HOMEPAGE) return routeView;
  const aliasedView = LEGACY_VIEW_ALIASES[firstSegment.toLowerCase()];
  if (aliasedView) return aliasedView;

  if (
    firstSegment.toLowerCase() === "projects" ||
    firstSegment === ViewType.PROJECTS
  ) {
    return ViewType.CLIENTS;
  }

  return Object.values(ViewType).find(view =>
    view.toLowerCase() === firstSegment.toLowerCase() ||
    view.toLowerCase().replace(/ /g, "-") === firstSegment.toLowerCase()
  ) ?? null;
}

function getInitialActiveView(isAuthenticated: boolean, currentPath: string): ViewType {
  const routeView = resolveAuthenticatedViewFromHash(currentPath);
  if (routeView) return routeView;

  if (isAuthenticated) {
    try {
      const lastRoute = window.localStorage.getItem(LAST_ROUTE_STORAGE_KEY);
      if (lastRoute) {
        const storedView = resolveAuthenticatedViewFromHash(lastRoute);
        if (storedView) return storedView;
      }
    } catch (error) {
      console.warn("[Routing] Failed to read last route:", error);
    }
  }

  return ViewType.DASHBOARD;
}

export interface UseAppRoutingProps {
  isAuthenticated: boolean;
  profile: any;
  onMarkNotificationRead: (id: string) => void;
  appDataLoader: {
    loadTotals: () => Promise<void>;
    loadClientFeedback: () => Promise<void>;
  };
}

export interface UseAppRoutingReturn {
  route: string;
  activeView: ViewType;
  setActiveView: React.Dispatch<React.SetStateAction<ViewType>>;
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isSearchOpen: boolean;
  setIsSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
  initialAction: NavigationAction | null;
  setInitialAction: React.Dispatch<React.SetStateAction<NavigationAction | null>>;
  handleNavigation: (view: ViewType, action?: NavigationAction, notificationId?: string) => void;
}

export function useAppRouting({
  isAuthenticated,
  onMarkNotificationRead,
}: UseAppRoutingProps): UseAppRoutingReturn {
  const location = useLocation();
  const navigate = useNavigate();

  const fullPath = `${location.pathname}${location.search}`;
  const [activeView, setActiveView] = useState<ViewType>(() => getInitialActiveView(isAuthenticated, location.pathname));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [initialAction, setInitialAction] = useState<NavigationAction | null>(null);
  const [route, setRoute] = useState<string>(() => fullPath || "/");

  // Sync react-router-dom location with activeView & deep-link query params
  useEffect(() => {
    const pathname = location.pathname || "/";
    const search = location.search || "";

    if (pathname !== "/" && pathname !== "") {
      const resolvedView = resolveAuthenticatedViewFromHash(pathname);
      if (resolvedView) {
        setActiveView(resolvedView);
        setRoute(`/${resolvedView}`);

        if (search) {
          const params = new URLSearchParams(search);
          const actionType = params.get("action");
          const id = params.get("id");
          const tab = params.get("tab") as NavigationAction["tab"] | undefined;
          const notifId = params.get("notifId");

          if (actionType || id) {
            setInitialAction({
              type: actionType || "VIEW",
              id: id || undefined,
              tab: tab || undefined,
            });
          }
          if (notifId && onMarkNotificationRead) {
            onMarkNotificationRead(notifId);
          }
        }
        return;
      }
      setRoute(`${pathname}${search}`);
      return;
    }

    setRoute(`/${search}`);
  }, [location.pathname, location.search, onMarkNotificationRead]);

  // Persist last route for post-login redirect
  useEffect(() => {
    if (isAuthenticated) {
      try {
        const navigationPath = viewToRoutePath(activeView);
        window.localStorage.setItem(LAST_ROUTE_STORAGE_KEY, `#/${navigationPath}`);
      } catch (e) {
        console.warn("[Routing] Failed to persist last route:", e);
      }
    }
  }, [isAuthenticated, activeView]);

  // Handle navigation via react-router-dom with optional deep-link action & notificationId
  const handleNavigation = useCallback(
    (view: ViewType, action?: NavigationAction, notificationId?: string) => {
      const resolvedView = view === ViewType.PROJECTS ? ViewType.CLIENTS : view;
      setActiveView(resolvedView);
      if (action) {
        setInitialAction(action);
      } else {
        setInitialAction(null);
      }
      if (notificationId && onMarkNotificationRead) {
        onMarkNotificationRead(notificationId);
      }

      const params = new URLSearchParams();
      if (action?.type) params.set("action", action.type);
      if (action?.id) params.set("id", action.id);
      if (action?.tab) params.set("tab", action.tab);
      if (notificationId) params.set("notifId", notificationId);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const navigationPath = viewToRoutePath(resolvedView);
      navigate(`/${navigationPath}${queryString}`);
      setIsSidebarOpen(false);
      setIsSearchOpen(false);
    },
    [navigate, onMarkNotificationRead],
  );

  return {
    route,
    activeView,
    setActiveView,
    isSidebarOpen,
    setIsSidebarOpen,
    isSearchOpen,
    setIsSearchOpen,
    initialAction,
    setInitialAction,
    handleNavigation,
  };
}

