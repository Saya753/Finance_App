import api from "./api";

// export async function loginUser(username, password) {
//   const formData = new URLSearchParams();

//   formData.append("username", username);
//   formData.append("password", password);

//   const response = await api.post("/auth/login", formData, {
//     headers: {
//       "Content-Type": "application/x-www-form-urlencoded",
//     },
//   });

//   const accessToken = response.data.access_token;
//   const refreshToken = response.data.refresh_token;

//   if (!accessToken) {
//     throw new Error("توکن ورود از سمت سرور دریافت نشد.");
//   }

//   localStorage.setItem("access_token", accessToken);

//   if (refreshToken) {
//     localStorage.setItem("refresh_token", refreshToken);
//   }

//   return response.data;
// }

export async function loginUser(username, password) {
  const response = await api.post("/auth/login", {
    username,
    password,
  });
  console.log("LOGIN RESPONSE:", response.data);
  const accessToken = response.data.accessToken || response.data.access_token;
  const refreshToken =
    response.data.refreshToken || response.data.refresh_token;

  if (!accessToken) {
    throw new Error("توکن ورود از سمت سرور دریافت نشد.");
  }

  localStorage.setItem("access_token", accessToken);

  if (refreshToken) {
    localStorage.setItem("refresh_token", refreshToken);
  }

  if (response.data.user) {
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
}

export async function registerUser(payload) {
  const response = await api.post("/auth/register", payload);
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/auth/me");
  console.log("CURRENT USER RESPONSE:", response.data);
  return response.data;
}

export async function updateProfile(payload) {
  const response = await api.put("/auth/update-profile", payload);
  return response.data;
}

export async function deleteAccount() {
  const response = await api.delete("/auth/delete-account");
  return response.data;
}

export async function logoutUser() {
  try {
    await api.post("/auth/logout");
  } catch {
    // اگر logout سمت سرور خطا داد، باز هم توکن‌های فرانت پاک می‌شوند.
  }

  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
}

// import api from "./api";

// export async function loginUser({ email, username, password }) {
//   const formData = new URLSearchParams();

//   formData.append("username", email || username);
//   formData.append("password", password);

//   const response = await api.post("/auth/login", formData, {
//     headers: {
//       "Content-Type": "application/x-www-form-urlencoded",
//     },
//   });

//   const token = response.data.access_token;

//   if (token) {
//     localStorage.setItem("access_token", token);
//   }

//   return response.data;
// }

// export async function registerUser(userData) {
//   const payload = {
//     username: userData.username,
//     email: userData.email,
//     password: userData.password,
//   };

//   if (userData.full_name) {
//     payload.full_name = userData.full_name;
//   }

//   const response = await api.post("/auth/register", payload);
//   return response.data;
// }

// export async function getCurrentUser() {
//   const response = await api.get("/auth/me");
//   return response.data;
// }

// export async function logoutUser() {
//   localStorage.removeItem("access_token");
// }
