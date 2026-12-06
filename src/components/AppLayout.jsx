import { Outlet } from "react-router";
import Container from "react-bootstrap/Container";
import Menu from "./Menu";

export default function AppLayout() {
  return (
    <>
      <Container fluid className="view-container overflow-y-scroll no-scrollbar">
        <Outlet />
      </Container>

      <Menu />
    </>
  );
}