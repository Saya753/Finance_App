import React from "react";

function UserTable({ users, ...props }) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow">
        <p className="text-gray-600">Loading users...</p>
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow">
        <p className="text-gray-600">No users found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow">
      <div className="border-b px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-800">Users</h2>
        <p className="text-sm text-gray-500">
          Manage registered users in the system.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                ID
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Name
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Username
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Email
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Phone
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Status
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Verified
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {users.map((user) => {
              const fullName = `${user.first_name || ""} ${
                user.last_name || ""
              }`.trim();

              return (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-700">{user.id}</td>

                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {fullName || "-"}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {user.username}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {user.email || "-"}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {user.phone_number || "-"}
                  </td>

                  <td className="px-6 py-4">
                    {user.is_active ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        Inactive
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    {user.is_verified ? (
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                        Verified
                      </span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                        Not Verified
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          onToggleUserStatus(user.id, !user.is_active)
                        }
                        className={`rounded-lg px-3 py-2 text-xs font-semibold text-white ${
                          user.is_active
                            ? "bg-orange-500 hover:bg-orange-600"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {user.is_active ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        onClick={() => onDeleteUser(user.id)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserTable;
