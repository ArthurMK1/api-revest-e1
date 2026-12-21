import { useEffect, useState } from "react";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import DetailPage from "./pages/DetailPage";
import RoupaFormPage from "./pages/RoupaFormPage";
import LoginPage from "./pages/LoginPage";
import { AuthProvider } from "./store/authStore";
import { ToastProvider } from "./store/toastStore";

function useHashRoute(): [string, (route: string) => void] {
  const [route, setRoute] = useState(window.location.hash || "#/");
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || "#/");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const navigate = (next: string) => {
    if (window.location.hash === next) {
      setRoute(next);
    } else {
      window.location.hash = next;
    }
    window.scrollTo({ top: 0 });
  };
  return [route, navigate];
}

function App() {
  const [route, navigate] = useHashRoute();

  let page: React.ReactNode;
  const detailMatch = route.match(/^#\/roupa\/([^/]+)/);
  const editMatch = route.match(/^#\/editar\/([^/]+)/);

  if (route === "#/login") {
    page = <LoginPage onNavigate={navigate} />;
  } else if (detailMatch) {
    page = <DetailPage id={detailMatch[1]} onNavigate={navigate} />;
  } else if (route === "#/nova") {
    page = <RoupaFormPage id={null} onNavigate={navigate} />;
  } else if (editMatch) {
    page = <RoupaFormPage id={editMatch[1]} onNavigate={navigate} />;
  } else {
    page = <HomePage onNavigate={navigate} />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header onNavigate={navigate} />
      <div className="flex-1">{page}</div>
      <footer className="mt-auto border-t border-line py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-xs tracking-widest uppercase text-ink-soft">
          REVEST — Moda editorial · {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
}

export default function Root() {
  return (
    <AuthProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AuthProvider>
  );
}
