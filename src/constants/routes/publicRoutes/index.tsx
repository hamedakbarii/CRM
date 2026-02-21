import { Navigate } from 'react-router-dom'


export const publicRoutes = [
  {
    path: "/login",
    element: null,
    children: [
      {
        path: "/login",
        element: null
      },
    ],
  },

  { path: '*', element: <Navigate to="/login" /> },
]
