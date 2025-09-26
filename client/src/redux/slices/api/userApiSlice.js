import { USERS_URL } from "../../../utils/contants";
import { apiSlice } from "../apiSlice";

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    updateUser: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/profile`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getTeamLists: builder.query({
      query: ({ search }) => ({
        url: `${USERS_URL}/get-team?search=${search}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    getNotifications: builder.query({
      query: () => ({
        url: `${USERS_URL}/notifications`,
        method: "GET",
        credentials: "include",
      }),
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `${USERS_URL}/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

    userAction: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/${data?.id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    markNotiAsRead: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/read-noti?isReadType=${data.type}&id=${data?.id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    changePassword: builder.mutation({
      query: ({ token, password }) => ({
        url: '/user/change-password',
        method: 'PUT',
        body: { password },
        headers: {
          Authorization: `Bearer ${token}`, // Include token in the headers
        },
      }),
    }),

     // New getUsers query to fetch only _id, name, and role
     getUsers: builder.query({
      query: () => ({
        url: `${USERS_URL}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    // New ActivateUser mutation
    activateUser: builder.mutation({
      query: ({ token }) => ({
        url: `${USERS_URL}/activate/${token}`, // Use the token in the URL
        method: "GET",
        credentials: "include", // Include if authentication cookies are required
      }),
    }),

    ForgotPassword: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/forgot-password`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),

    // changeUserPassword: builder.mutation({
    //   query: ({ password }) => ({
    //     url: "/user/change-password",
    //     method: "PUT",
    //     headers: {
    //       Authorization: `Bearer ${localStorage.getItem("resetToken")}`, // Or where the token is stored
    //     },
    //     body: { password },
    //   }),
    // }),
    
    
  }),
});

export const {
  useUpdateUserMutation,
  useGetTeamListsQuery,
  useDeleteUserMutation,
  useUserActionMutation,
  useChangePasswordMutation,
  useGetNotificationsQuery,
  useMarkNotiAsReadMutation,
  useGetUsersQuery,
  useActivateUserMutation,
  useForgotPasswordMutation,
  useChangeUserPasswordMutation,
} = userApiSlice;
