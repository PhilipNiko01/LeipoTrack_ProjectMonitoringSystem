import { TASKS_URL } from "../../../utils/contants";
import { apiSlice } from "../apiSlice";

export const postApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createTask: builder.mutation({
      query: (data) => ({
        url: `${TASKS_URL}/create`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),

    duplicateTask: builder.mutation({
      query: (id) => ({
        url: `${TASKS_URL}/duplicate/${id}`,
        method: "POST",
        body: {},
        credentials: "include",
      }),
    }),

    updateTask: builder.mutation({
      query: (data) => ({
        url: `${TASKS_URL}/update/${data._id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getAllTask: builder.query({
      query: ({ strQuery, isTrashed, search }) => ({
        url: `${TASKS_URL}?stage=${strQuery}&isTrashed=${isTrashed}&search=${search}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    getDasboardStats: builder.query({
      query: () => ({
        url: `${TASKS_URL}/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),

    getSingleTask: builder.query({
      query: (id) => ({
        url: `${TASKS_URL}/${id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    createSubTask: builder.mutation({
      query: ({ data, id }) => ({
        url: `${TASKS_URL}/create-subtask/${id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    postTaskActivity: builder.mutation({
      query: ({ data, id }) => ({
        url: `${TASKS_URL}/activity/${id}`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),

    trashTast: builder.mutation({
      query: ({ id }) => ({
        url: `${TASKS_URL}/${id}`,
        method: "PUT",
        credentials: "include",
      }),
    }),

    deleteRestoreTast: builder.mutation({
      query: ({ id, actionType }) => ({
        url: `${TASKS_URL}/delete-restore/${id}?actionType=${actionType}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

    changeTaskStage: builder.mutation({
      query: (data) => ({
        url: `${TASKS_URL}/change-stage/${data?.id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    changeSubtaskStatus: builder.mutation({
      query: (data) => ({
        url: `${TASKS_URL}/change-status/${data?.id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getCalendarTasks: builder.query({
      query: () => ({
        url: `${TASKS_URL}/calendar-tasks`, // Ensure this matches your route
        method: "GET",
        credentials: "include",
      }),
    }),

    getAllTaskTimeline: builder.query({
      query: () => ({
        url: `${TASKS_URL}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    // updateSubTask: builder.mutation({
    //   query: ({ data, id }) => ({
    //     url: `${TASKS_URL}/update-subtask/${id}`, // Update the subtask by its ID
    //     method: "PUT", // PUT is used for updating existing resources
    //     body: data,
    //     credentials: "include",
    //   }),
    // }),

    deleteSubTask: builder.mutation({
      query: (id) => ({
        url: `${TASKS_URL}/delete-subtask/${id}`, // Use the subtask ID to delete the specific subtask
        method: "DELETE", // DELETE is used to remove resources
        credentials: "include",
      }),
    }),

  }),
});



export const {
  usePostTaskActivityMutation,
  useCreateTaskMutation,
  useGetAllTaskQuery,
  useCreateSubTaskMutation,
  useTrashTastMutation,
  useDeleteRestoreTastMutation,
  useDuplicateTaskMutation,
  useUpdateTaskMutation,
  useGetSingleTaskQuery,
  useGetDasboardStatsQuery,
  useChangeTaskStageMutation,
  useChangeSubtaskStatusMutation,
  useGetCalendarTasksQuery,
  useGetAllTaskTimelineQuery,
  useDeleteSubTaskMutation,
  useUpdateSubTaskMutation,
} = postApiSlice;
