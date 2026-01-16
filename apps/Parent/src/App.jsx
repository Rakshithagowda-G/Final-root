import { Router } from "./Router";
import { DarkModeProvider } from "./contexts/DarkModeContext";
import "./index.css";

import { ParentAuthProvider } from "./contexts/ParentAuthContext";

function App() {
  return (
    <DarkModeProvider>
      <ParentAuthProvider>
        <Router />
      </ParentAuthProvider>
    </DarkModeProvider>
  );
}

export default App;

