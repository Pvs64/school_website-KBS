import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import MovingAnnouncementBar from "../components/common/MovingAnnouncementBar";
import Footer from "../components/common/Footer";

const MainLayout = () => {
  return (
    <div className="relative z-10 min-h-screen flex flex-col overflow-x-hidden bg-transparent">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <MovingAnnouncementBar />
      <Footer />
    </div>
  );
};

export default MainLayout;
