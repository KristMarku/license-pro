import { useEffect, useState } from "react";
import Home from "./pages/Home";
import FieldPicker from "./pages/FieldPicker";
import { fieldStructures } from "./data/fieldStructures";

function App() {
  const [selectedField, setSelectedField] = useState(null);
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem("mentora-theme") ?? "light",
  );

  useEffect(() => {
    window.localStorage.setItem("mentora-theme", theme);
  }, [theme]);

  return (
    <div className="appShell" data-theme={theme}>
      <button
        className="themeToggle"
        type="button"
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        aria-pressed={theme === "dark"}
        onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
      >
        <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
        {theme === "light" ? "Dark mode" : "Light mode"}
      </button>

      {selectedField ? (
        <Home
          key={selectedField}
          structure={fieldStructures[selectedField]}
          onChangeField={() => setSelectedField(null)}
        />
      ) : (
        <FieldPicker onSelectField={setSelectedField} />
      )}
    </div>
  );
}

export default App;
