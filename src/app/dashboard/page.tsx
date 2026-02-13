// import { cookies } from "next/headers";
// import { configureAmplifyServer } from "@/lib/amplify-server-utils";
// import { runWithAmplifyServerContext } from "@aws-amplify/adapter-nextjs";
// import { fetchAuthSession, getCurrentUser } from "aws-amplify/auth/server";

// export default async function DashboardPage() {
//   configureAmplifyServer();
//   const cookieStore = await cookies();

//   const user = await runWithAmplifyServerContext({
//     nextServerContext: { cookies: cookieStore },
//     operation: async (contextSpec) => {
//       const currentUser = await getCurrentUser(contextSpec);
//       const session = await fetchAuthSession(contextSpec);

//       return {
//         username: currentUser.username,
//         email: currentUser.signInDetails?.loginId,
//         hasToken: !!session.tokens?.idToken,
//       };
//     },
//   });

//   return (
//     <div className="p-6">
//       <h1>Dashboard</h1>
//       <p>Username: {user.username}</p>
//       <p>Email: {user.email}</p>
//     </div>
//   );
// }
