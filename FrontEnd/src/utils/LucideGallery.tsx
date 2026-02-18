import React, { useState } from "react";
import * as LucideReact from "lucide-react";
import iconList from "./lucide-icons.json";

function toPascalCase(name: string) {
  return name
    .split(/[-_ ]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");
}

const LucideGallery: React.FC = () => {
  const [query, setQuery] = useState("");

  const filtered = iconList.filter((n) =>
    n.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Catálogo de íconos Lucide</h2>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar ícono..."
        className="border border-gray-300 rounded-md p-2 mb-6 w-full max-w-md focus:ring-2 focus:ring-blue-400"
      />
      <p className="mb-4 text-gray-600">
        Mostrando <b>{filtered.length}</b> de {iconList.length} íconos
      </p>

      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 gap-4">
        {filtered.map((name) => {
          const pascal = toPascalCase(name);
          const Icon = (LucideReact as any)[pascal];
          return Icon ? (
            <div
              key={name}
              className="flex flex-col items-center justify-center border rounded-lg p-3 hover:bg-gray-100 transition cursor-pointer"
              onClick={() => navigator.clipboard.writeText(pascal)}
              title={`Copiar: ${pascal}`}
            >
              <Icon className="w-6 h-6 mb-2 text-blue-600" />
              <span className="text-xs text-gray-700">{pascal}</span>
            </div>
          ) : (
            <div
              key={name}
              className="flex flex-col items-center justify-center border rounded-lg p-3 bg-gray-100 text-gray-400 cursor-not-allowed"
            >
              <span className="text-xs">{name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LucideGallery;
