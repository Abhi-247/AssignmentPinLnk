import { useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import  getAccessToken  from "./services/api";

function App() {
  useEffect(() => {
    getAccessToken();
  }, []);
  return <Dashboard />;
}

export default App;