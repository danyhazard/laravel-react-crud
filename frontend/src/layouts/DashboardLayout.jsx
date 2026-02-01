import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 ml-0 sm:ml-4 lg:ml-8 mr-0 sm:mr-4 lg:mr-8 w-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
