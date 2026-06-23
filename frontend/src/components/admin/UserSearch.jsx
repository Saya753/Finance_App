import React from "react";

function UserSearch({ search, setSearch }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">Users</h2>

      <input
        type="text"
        placeholder="Search user..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-64 rounded-lg border px-3 py-2 text-sm"
      />
    </div>
  );
}

export default UserSearch;
