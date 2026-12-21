import { useRef } from 'react';
import { useLocation } from 'react-router-dom';

let lastRoutePath = null;
let lastRouteDirection = 'right';

export function RouteMotion({ children }) {
  const { pathname } = useLocation();
  const transition = useRef(null);

  if (lastRoutePath !== pathname) {
    lastRouteDirection = lastRouteDirection === 'right' ? 'left' : 'right';
    lastRoutePath = pathname;
  }
  transition.current = { pathname, direction: lastRouteDirection };

  return (
    <div key={pathname} className={`ae-route-enter ae-route-enter-from-${transition.current.direction}`}>
      {children}
    </div>
  );
}
