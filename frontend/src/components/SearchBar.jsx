// src/components/SearchBar.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?query=${query}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-lg mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search"
        className="flex-grow px-4 py-2 border rounded-l focus:outline-none focus:ring focus:ring-blue-500"
      />
      <button
        type="submit"
        className="px-4 py-2 bg-gray-200 border-l rounded-r hover:bg-gray-300"
      >
        🔍
      </button>
    </form>
  );
}
