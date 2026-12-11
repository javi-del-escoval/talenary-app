import { Outlet, useLocation } from "react-router";
import Container from "react-bootstrap/Container";
import Menu from "./Menu";

export default function AppLayout() {
  const { pathname } = useLocation();
  // The reader sizes itself; every other screen leaves room for the floating menu.
  const menuSpace = pathname === '/reader' ? '' : ' with-menu-space';

  return (
    <>
      <Container fluid className={`view-container overflow-y-scroll no-scrollbar${menuSpace}`}>
        <Outlet />
      </Container>

      <Menu />
    </>
  );
}
